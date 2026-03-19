/**
 * Avatar generation service.
 * Supports two paths:
 * 1. Via Firebase Cloud Functions (requires valid session)
 * 2. Direct PixelLab API (when user provides their own API key - bypasses session)
 *
 * Get a PixelLab API key at https://pixellab.ai/account
 */

import { auth, functions } from "./firebase";
import { httpsCallable } from "firebase/functions";

export type AvatarGender = "male" | "female" | "neutral";

export interface GenerateAvatarParams {
  gender: AvatarGender;
  description?: string;
}

export interface GenerateAvatarResult {
  imageUrl: string;
  localAssetIndex?: number;
}

/** Direction keys for 8-direction sprites */
/** Clockwise rotation starting from south (front-facing) */
export const SPRITE_DIRECTIONS = ["south", "south-west", "west", "north-west", "north", "north-east", "east", "south-east"] as const;

/** Result from trainer sprite generation - all 8 directional URLs */
export interface GenerateTrainerSpriteResult {
  spriteUrls: Record<string, string>;
}

const PIXELLAB_API_URL = "https://api.pixellab.ai/v2";
const POLL_INTERVAL_MS = 5000; // 5 seconds - PixelLab typically takes 2-5 min
const MAX_POLL_ATTEMPTS = 90; // ~7.5 min of polling (PixelLab can occasionally take longer)
const FETCH_TIMEOUT_MS = 30000; // 30s per request to avoid hanging on slow networks

/** Build a consistent style-enriched description for all generation paths. */
function buildStyledDescription(params: GenerateAvatarParams): string {
  const descParts = [
    params.description?.trim(),
    `pickleball trainer, sporty, friendly, ${params.gender}`,
    "anime style, large eyes, clean linework, bold colors, dynamic pose, pixel art game sprite",
  ].filter(Boolean);
  return descParts.join(", ");
}

/** Fetch with timeout to avoid hanging on slow networks */
async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = FETCH_TIMEOUT_MS, ...fetchOpts } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...fetchOpts, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

/** Build 8-direction sprite URLs from rotation_urls. Maps 4-dir to 8 when needed. */
function buildSpriteUrlsFromRotationUrls(rotationUrls: Record<string, string>): Record<string, string> {
  const get = (...keys: string[]) => {
    for (const key of keys) {
      const v = rotationUrls[key] ?? rotationUrls[key.toLowerCase()];
      if (typeof v === "string" && (v.startsWith("http") || v.startsWith("data:"))) return v;
    }
    return null;
  };
  const north = get("north", "n", "up");
  const south = get("south", "s", "down");
  const east = get("east", "e", "right");
  const west = get("west", "w", "left");
  const ne = get("north-east", "ne", "northeast");
  const nw = get("north-west", "nw", "northwest");
  const se = get("south-east", "se", "southeast");
  const sw = get("south-west", "sw", "southwest");

  const result: Record<string, string> = {};
  if (north) result.north = north;
  if (south) result.south = south;
  if (east) result.east = east;
  if (west) result.west = west;
  const fallback = north ?? south ?? east ?? west;
  if (fallback) {
    result["north-east"] = ne ?? north ?? east ?? fallback;
    result["north-west"] = nw ?? north ?? west ?? fallback;
    result["south-east"] = se ?? south ?? east ?? fallback;
    result["south-west"] = sw ?? south ?? west ?? fallback;
  }
  return result;
}

/** Picklemon trainer proportions: anime-style with slightly smaller limbs for a slender look */
const PICKLEMON_PROPORTIONS = {
  type: "custom" as const,
  head_size: 0.9,
  arms_length: 1.1,
  legs_length: 1.5,
  shoulder_width: 0.8,
  hip_width: 1.0,
};

/**
 * Generate avatar by calling PixelLab API directly with user's API key.
 * Uses create-character-with-8-directions, falls back to 4-directions.
 * Extracts south frame only. Saves to PixelLab site.
 */
async function generateAvatarDirect(
  apiKey: string,
  params: GenerateAvatarParams
): Promise<GenerateAvatarResult> {
  const fullDescription = buildStyledDescription(params);

  const requestBody = {
    description: fullDescription,
    image_size: { width: 80, height: 80 },
    template_id: "mannequin",
    proportions: PICKLEMON_PROPORTIONS,
    outline: "single color black outline",
    shading: "basic shading",
    detail: "medium detail",
  };

  let createRes: Response;
  try {
    createRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/create-character-with-8-directions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });
    if (createRes.status === 404) {
      createRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/create-character-with-4-directions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });
    }
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("Request timed out. Check your connection and try again.");
    }
    throw e;
  }

  if (!createRes.ok) {
    const errText = await createRes.text();
    if (createRes.status === 401) throw new Error("Invalid PixelLab API key");
    if (createRes.status === 402) throw new Error("Insufficient PixelLab credits");
    throw new Error(errText || `PixelLab error: ${createRes.status}`);
  }

  const createJson = (await createRes.json()) as Record<string, unknown>;
  const createData = createJson.data as Record<string, unknown> | undefined;
  const characterId = String(createJson.character_id ?? createData?.character_id ?? "").trim();
  const jobId = String(createJson.background_job_id ?? createData?.background_job_id ?? "").trim();

  if (!characterId || !jobId) {
    throw new Error("Invalid response from PixelLab");
  }

  const startMs = Date.now();
  let noImageRetries = 0;
  const MAX_NO_IMAGE_RETRIES = 6; // ~30s of retries when job done but image not yet available
  if (__DEV__) console.log("[Avatar] Job created, polling every 5s. PixelLab typically takes 2-5 min.");

  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    let jobRes: Response;
    try {
      jobRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/background-jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        throw new Error("Request timed out. Check your connection and try again.");
      }
      throw e;
    }

    if (!jobRes.ok) throw new Error("Failed to check avatar status");

    const jobData = (await jobRes.json()) as Record<string, unknown>;
    const data = jobData.data as Record<string, unknown> | undefined;
    const status = String(jobData.status ?? data?.status ?? "pending").toLowerCase();

    if (status === "failed") throw new Error("Avatar generation failed");

    const isCompleted = [
      "completed",
      "complete",
      "done",
      "success",
      "succeeded",
      "finished",
      "fulfilled",
      "ready",
    ].includes(status);

    if (__DEV__ && attempt % 6 === 0) {
      console.log(`[Avatar] Poll #${attempt + 1} (${Math.round((Date.now() - startMs) / 1000)}s): job=${status}`);
    }

    if (isCompleted) {
      let charRes: Response;
      try {
        charRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/characters/${characterId}`, {
          headers: { Authorization: `Bearer ${apiKey}` },
        });
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") {
          throw new Error("Request timed out. Check your connection and try again.");
        }
        throw e;
      }

      if (charRes.status === 423) {
        if (__DEV__) console.log(`[Avatar] Character 423 (still generating), retry in 5s`);
        await new Promise((r) => setTimeout(r, 5000));
        continue;
      }
      if (!charRes.ok) throw new Error("Failed to fetch avatar");

      const charData = (await charRes.json()) as Record<string, unknown>;
      const charDataObj = (charData.data ?? charData.result ?? charData) as Record<string, unknown>;

      // Top-level image URL fallback (some APIs put it here)
      const topLevelUrl =
        (charDataObj.image_url ?? charDataObj.url ?? charDataObj.thumbnail_url ?? charDataObj.preview_url) as string | undefined;
      if (typeof topLevelUrl === "string" && (topLevelUrl.startsWith("http") || topLevelUrl.startsWith("data:"))) {
        if (__DEV__) console.log(`[Avatar] Done (top-level) in ${Math.round((Date.now() - startMs) / 1000)}s`);
        return { imageUrl: topLevelUrl };
      }

      // PixelLab API v2: rotation_urls = { south, west, east, north } or 8-dir { north, south, east, west, ne, nw, se, sw }
      const rotationUrlsRaw = charDataObj.rotation_urls as Record<string, string> | undefined;
      if (rotationUrlsRaw && typeof rotationUrlsRaw === "object") {
        const url =
          rotationUrlsRaw.south ?? rotationUrlsRaw.down ?? rotationUrlsRaw.west ?? rotationUrlsRaw.east ?? rotationUrlsRaw.north;
        if (typeof url === "string" && (url.startsWith("http") || url.startsWith("data:"))) {
          if (__DEV__) console.log(`[Avatar] Done (rotation_urls) in ${Math.round((Date.now() - startMs) / 1000)}s`);
          return { imageUrl: url };
        }
      }

      type FrameLike = {
        direction?: string;
        name?: string;
        url?: string;
        image_url?: string;
        image?: { url?: string; base64?: string };
        frames?: Array<{ url?: string; image_url?: string; image?: { url?: string; base64?: string } }>;
      };

      let rotations: FrameLike[] = [];
      const rotRaw =
        charDataObj.rotations ??
        charDataObj.images ??
        charDataObj.static_images ??
        charDataObj.sprites ??
        charData.rotations ??
        charData.images;
      if (Array.isArray(rotRaw)) {
        rotations = rotRaw as FrameLike[];
      } else if (rotRaw && typeof rotRaw === "object" && !Array.isArray(rotRaw)) {
        rotations = Object.entries(rotRaw as Record<string, unknown>).map(([dir, val]) =>
          typeof val === "object" && val ? { ...(val as FrameLike), direction: dir } : ({} as FrameLike)
        ).filter((r) => r && Object.keys(r).length > 0);
      }
      if (rotations.length === 0) {
        for (const d of ["south", "down", "north", "east", "west"]) {
          const v = charDataObj[d];
          if (v && typeof v === "object") rotations.push({ ...(v as FrameLike), direction: d });
        }
      }

      const southFrame =
        rotations.find((r) =>
          ["south", "down"].includes((r.direction ?? r.name ?? "").toLowerCase())
        ) ?? rotations[0];

      const extractImageUrl = (f: FrameLike | unknown): string | null => {
        if (!f) return null;
        if (typeof f === "string" && (f.startsWith("http") || f.startsWith("data:"))) return f;
        const frame = f as FrameLike;
        let url = frame.url ?? frame.image_url ?? frame.image?.url;
        if (!url && frame.frames?.[0]) {
          const f0 = frame.frames[0];
          url = f0.url ?? f0.image_url ?? f0.image?.url;
        }
        if (url) return url;
        if (frame.image?.base64) return `data:image/png;base64,${frame.image.base64}`;
        const f0b64 = frame.frames?.[0]?.image?.base64;
        if (f0b64) return `data:image/png;base64,${f0b64}`;
        return null;
      };

      const framesToTry = [southFrame, ...rotations].filter(Boolean);
      for (const frame of framesToTry) {
        const imageUrl = extractImageUrl(frame);
        if (imageUrl) {
          if (__DEV__) console.log(`[Avatar] Done in ${Math.round((Date.now() - startMs) / 1000)}s`);
          return { imageUrl };
        }
      }

      // Last resort: recursively search for any url/image_url/base64 in the response
      const findFirstImageUrl = (obj: unknown): string | null => {
        if (!obj || typeof obj !== "object") return null;
        const o = obj as Record<string, unknown>;
        const u = o.url ?? o.image_url;
        if (typeof u === "string" && (u.startsWith("http") || u.startsWith("data:"))) return u;
        const img = o.image as Record<string, unknown> | undefined;
        if (img?.base64 && typeof img.base64 === "string") return `data:image/png;base64,${img.base64}`;
        for (const v of Object.values(o)) {
          if (Array.isArray(v)) {
            for (const item of v) {
              const found = findFirstImageUrl(item);
              if (found) return found;
            }
          } else if (v && typeof v === "object") {
            const found = findFirstImageUrl(v);
            if (found) return found;
          }
        }
        return null;
      };
      const deepUrl = findFirstImageUrl(charDataObj) ?? findFirstImageUrl(charData);
      if (deepUrl) {
        if (__DEV__) console.log(`[Avatar] Done (deep search) in ${Math.round((Date.now() - startMs) / 1000)}s`);
        return { imageUrl: deepUrl };
      }

      noImageRetries++;
      if (__DEV__) {
        console.warn(
          `[Avatar] Character ready but no image found (retry ${noImageRetries}/${MAX_NO_IMAGE_RETRIES}). Keys:`,
          Object.keys(charDataObj),
          "Rotations:",
          rotations.length
        );
      }
      if (noImageRetries >= MAX_NO_IMAGE_RETRIES) {
        throw new Error(
          "Avatar was generated but the image could not be loaded. Please try again or check your PixelLab account."
        );
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
      continue;
    }

    noImageRetries = 0; // reset when job not yet completed
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error("Avatar generation timed out. Please try again.");
}

/**
 * Generate trainer sprite (8 directions) by calling PixelLab API directly.
 * Uses create-character-with-8-directions, falls back to 4-directions if needed.
 * Targets Pokémon DS-era proportions (smaller head, longer torso/legs) instead of chibi.
 */
export async function generateTrainerSprite(
  params: GenerateAvatarParams,
  pixelLabApiKey?: string | null
): Promise<GenerateTrainerSpriteResult> {
  const key = pixelLabApiKey?.trim() || process.env.EXPO_PUBLIC_PIXELLAB_API_KEY?.trim();
  if (!key) {
    throw new Error("PixelLab API key required. Add EXPO_PUBLIC_PIXELLAB_API_KEY or provide your key from pixellab.ai/account");
  }

  const fullDescription = buildStyledDescription(params);

  const requestBody = {
    description: fullDescription,
    image_size: { width: 128, height: 128 },
    template_id: "mannequin",
    proportions: PICKLEMON_PROPORTIONS,
    outline: "single color black outline",
    shading: "basic shading",
    detail: "medium detail",
  };

  let createRes: Response;
  try {
    createRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/create-character-with-8-directions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });
    if (createRes.status === 404) {
      createRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/create-character-with-4-directions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });
    }
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("Request timed out. Check your connection and try again.");
    }
    throw e;
  }

  if (!createRes.ok) {
    const errText = await createRes.text();
    if (createRes.status === 401) throw new Error("Invalid PixelLab API key");
    if (createRes.status === 402) throw new Error("Insufficient PixelLab credits");
    throw new Error(errText || `PixelLab error: ${createRes.status}`);
  }

  const createJson = (await createRes.json()) as Record<string, unknown>;
  const createData = createJson.data as Record<string, unknown> | undefined;
  const characterId = String(createJson.character_id ?? createData?.character_id ?? "").trim();
  const jobId = String(createJson.background_job_id ?? createData?.background_job_id ?? "").trim();

  if (!characterId || !jobId) {
    throw new Error("Invalid response from PixelLab");
  }

  const startMs = Date.now();
  let noImageRetries = 0;
  if (__DEV__) console.log("[TrainerSprite] Job created, polling every 5s. PixelLab typically takes 2-5 min.");

  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    let jobRes: Response;
    try {
      jobRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/background-jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${key}` },
      });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        throw new Error("Request timed out. Check your connection and try again.");
      }
      throw e;
    }

    if (!jobRes.ok) throw new Error("Failed to check sprite status");

    const jobData = (await jobRes.json()) as Record<string, unknown>;
    const data = jobData.data as Record<string, unknown> | undefined;
    const status = String(jobData.status ?? data?.status ?? "pending").toLowerCase();

    if (status === "failed") throw new Error("Sprite generation failed");

    const isCompleted = [
      "completed", "complete", "done", "success", "succeeded", "finished", "fulfilled", "ready",
    ].includes(status);

    if (__DEV__ && attempt % 6 === 0) {
      console.log(`[TrainerSprite] Poll #${attempt + 1} (${Math.round((Date.now() - startMs) / 1000)}s): job=${status}`);
    }

    if (isCompleted) {
      let charRes: Response;
      try {
        charRes = await fetchWithTimeout(`${PIXELLAB_API_URL}/characters/${characterId}`, {
          headers: { Authorization: `Bearer ${key}` },
        });
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") {
          throw new Error("Request timed out. Check your connection and try again.");
        }
        throw e;
      }

      if (charRes.status === 423) {
        if (__DEV__) console.log(`[TrainerSprite] Character 423 (still generating), retry in 5s`);
        await new Promise((r) => setTimeout(r, 5000));
        continue;
      }
      if (!charRes.ok) throw new Error("Failed to fetch sprite");

      const charData = (await charRes.json()) as Record<string, unknown>;
      const charDataObj = (charData.data ?? charData.result ?? charData) as Record<string, unknown>;

      const topLevelUrl =
        (charDataObj.image_url ?? charDataObj.url ?? charDataObj.thumbnail_url ?? charDataObj.preview_url) as string | undefined;
      if (typeof topLevelUrl === "string" && (topLevelUrl.startsWith("http") || topLevelUrl.startsWith("data:"))) {
        if (__DEV__) console.log(`[TrainerSprite] Done (top-level) in ${Math.round((Date.now() - startMs) / 1000)}s`);
        return { spriteUrls: { south: topLevelUrl, north: topLevelUrl, east: topLevelUrl, west: topLevelUrl, "north-east": topLevelUrl, "north-west": topLevelUrl, "south-east": topLevelUrl, "south-west": topLevelUrl } };
      }

      const rotationUrlsRaw = charDataObj.rotation_urls as Record<string, string> | undefined;
      if (rotationUrlsRaw && typeof rotationUrlsRaw === "object") {
        const spriteUrls = buildSpriteUrlsFromRotationUrls(rotationUrlsRaw);
        if (Object.keys(spriteUrls).length > 0) {
          if (__DEV__) console.log(`[TrainerSprite] Done (rotation_urls, ${Object.keys(spriteUrls).length} dirs) in ${Math.round((Date.now() - startMs) / 1000)}s`);
          return { spriteUrls };
        }
      }

      type FrameLike = {
        direction?: string;
        name?: string;
        url?: string;
        image_url?: string;
        image?: { url?: string; base64?: string };
        frames?: Array<{ url?: string; image_url?: string; image?: { url?: string; base64?: string } }>;
      };

      let rotations: FrameLike[] = [];
      const rotRaw =
        charDataObj.rotations ?? charDataObj.images ?? charDataObj.static_images ?? charDataObj.sprites ?? charData.rotations ?? charData.images;
      if (Array.isArray(rotRaw)) {
        rotations = rotRaw as FrameLike[];
      } else if (rotRaw && typeof rotRaw === "object" && !Array.isArray(rotRaw)) {
        rotations = Object.entries(rotRaw as Record<string, unknown>)
          .map(([dir, val]) => (typeof val === "object" && val ? { ...(val as FrameLike), direction: dir } : {} as FrameLike))
          .filter((r) => r && Object.keys(r).length > 0);
      }
      if (rotations.length === 0) {
        for (const d of ["south", "down", "north", "east", "west"]) {
          const v = charDataObj[d];
          if (v && typeof v === "object") rotations.push({ ...(v as FrameLike), direction: d });
        }
      }

      const southFrame = rotations.find((r) => ["south", "down"].includes((r.direction ?? r.name ?? "").toLowerCase())) ?? rotations[0];
      const extractImageUrl = (f: FrameLike | unknown): string | null => {
        if (!f) return null;
        if (typeof f === "string" && (f.startsWith("http") || f.startsWith("data:"))) return f;
        const frame = f as FrameLike;
        let url = frame.url ?? frame.image_url ?? frame.image?.url;
        if (!url && frame.frames?.[0]) url = frame.frames[0].url ?? frame.frames[0].image_url ?? frame.frames[0].image?.url;
        if (url) return url;
        if (frame.image?.base64) return `data:image/png;base64,${frame.image.base64}`;
        const f0b64 = frame.frames?.[0]?.image?.base64;
        if (f0b64) return `data:image/png;base64,${f0b64}`;
        return null;
      };

      const framesToTry = [southFrame, ...rotations].filter(Boolean);
      for (const frame of framesToTry) {
        const imageUrl = extractImageUrl(frame);
        if (imageUrl) {
          if (__DEV__) console.log(`[TrainerSprite] Done in ${Math.round((Date.now() - startMs) / 1000)}s`);
          return { spriteUrls: { south: imageUrl, north: imageUrl, east: imageUrl, west: imageUrl, "north-east": imageUrl, "north-west": imageUrl, "south-east": imageUrl, "south-west": imageUrl } };
        }
      }

      const findFirstImageUrl = (obj: unknown): string | null => {
        if (!obj || typeof obj !== "object") return null;
        const o = obj as Record<string, unknown>;
        const u = o.url ?? o.image_url;
        if (typeof u === "string" && (u.startsWith("http") || u.startsWith("data:"))) return u;
        const img = o.image as Record<string, unknown> | undefined;
        if (img?.base64 && typeof img.base64 === "string") return `data:image/png;base64,${img.base64}`;
        for (const v of Object.values(o)) {
          if (Array.isArray(v)) {
            for (const item of v) {
              const found = findFirstImageUrl(item);
              if (found) return found;
            }
          } else if (v && typeof v === "object") {
            const found = findFirstImageUrl(v);
            if (found) return found;
          }
        }
        return null;
      };
      const deepUrl = findFirstImageUrl(charDataObj) ?? findFirstImageUrl(charData);
      if (deepUrl) {
        if (__DEV__) console.log(`[TrainerSprite] Done (deep search) in ${Math.round((Date.now() - startMs) / 1000)}s`);
        return { spriteUrls: { south: deepUrl, north: deepUrl, east: deepUrl, west: deepUrl, "north-east": deepUrl, "north-west": deepUrl, "south-east": deepUrl, "south-west": deepUrl } };
      }

      noImageRetries++;
      if (__DEV__) {
        console.warn(`[TrainerSprite] Character ready but no image found (retry ${noImageRetries}/6). Keys:`, Object.keys(charDataObj));
      }
      if (noImageRetries >= 6) {
        throw new Error("Sprite was generated but the image could not be loaded. Please try again or check your PixelLab account.");
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
      continue;
    }

    noImageRetries = 0;
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error("Sprite generation timed out. Please try again.");
}

/**
 * Call a Firebase callable function. Uses SDK httpsCallable for correct auth/URL handling.
 */
async function callCallable<TData, TResult>(
  functionName: string,
  data: TData
): Promise<TResult> {
  const fn = httpsCallable<TData, TResult>(functions, functionName);
  const result = await fn(data);
  return result.data;
}

/**
 * Generates a custom avatar.
 * - If pixelLabApiKey is provided: calls PixelLab directly (no Firebase auth needed).
 * - Else if EXPO_PUBLIC_PIXELLAB_API_KEY is set: uses that (no Firebase auth needed).
 * - Otherwise: uses Cloud Functions (requires valid session).
 */
export async function generateAvatar(
  params: GenerateAvatarParams,
  pixelLabApiKey?: string | null
): Promise<GenerateAvatarResult> {
  const key = pixelLabApiKey?.trim() || process.env.EXPO_PUBLIC_PIXELLAB_API_KEY?.trim();
  if (key) {
    return generateAvatarDirect(key, params);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error("Must be signed in to generate avatar");
  }

  const payload = {
    gender: params.gender,
    description: buildStyledDescription(params),
  };

  const { characterId, jobId } = await callCallable<
    typeof payload,
    { characterId: string; jobId: string }
  >("generateAvatarFn", payload);

  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const statusData = await callCallable<
      { characterId: string; jobId: string },
      { status: string; imageUrl?: string; error?: string }
    >("getAvatarStatusFn", { characterId, jobId });

    if (statusData.status === "completed" && statusData.imageUrl) {
      return { imageUrl: statusData.imageUrl };
    }
    if (statusData.status === "failed") {
      throw new Error(statusData.error || "Avatar generation failed");
    }

    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error("Avatar generation timed out. Please try again.");
}

const PIXELLAB_KEY_STORAGE = "pixellab_api_key";

/** Get stored PixelLab API key (user's own key - optional) */
export async function getStoredPixelLabKey(): Promise<string | null> {
  try {
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    return await AsyncStorage.getItem(PIXELLAB_KEY_STORAGE);
  } catch {
    return null;
  }
}

/** Store PixelLab API key */
export async function setStoredPixelLabKey(key: string | null): Promise<void> {
  try {
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    if (key) {
      await AsyncStorage.setItem(PIXELLAB_KEY_STORAGE, key.trim());
    } else {
      await AsyncStorage.removeItem(PIXELLAB_KEY_STORAGE);
    }
  } catch {
    // ignore
  }
}
