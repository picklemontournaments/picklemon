/**
 * Upload trainer sprites to Firebase Storage.
 * Fetches each image from its source URL, uploads to trainer-sprites/{uid}/{direction}.png,
 * and returns a map of direction -> Firebase Storage download URL.
 */
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export async function uploadTrainerSprites(
  uid: string,
  spriteUrls: Record<string, string>
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const entries = Object.entries(spriteUrls);
  if (entries.length === 0) return result;

  const uploads = entries.map(async ([direction, url]) => {
    const blob = await (await fetch(url)).blob();
    const contentType = blob.type || "image/png";
    const storageRef = ref(storage, `trainer-sprites/${uid}/${direction}.png`);
    await uploadBytes(storageRef, blob, { contentType });
    const downloadUrl = await getDownloadURL(storageRef);
    return [direction, downloadUrl] as const;
  });

  const resolved = await Promise.all(uploads);
  for (const [direction, downloadUrl] of resolved) {
    result[direction] = downloadUrl;
  }
  return result;
}
