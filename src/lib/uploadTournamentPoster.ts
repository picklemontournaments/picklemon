import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export async function uploadTournamentPoster(
  tournamentId: string,
  uriOrBlob: string | Blob,
  mimeType?: string
): Promise<string> {
  const blob =
    typeof uriOrBlob === "string"
      ? await (await fetch(uriOrBlob)).blob()
      : uriOrBlob;
  const contentType = mimeType ?? blob.type ?? "image/jpeg";
  const storageRef = ref(
    storage,
    `tournament-posters/${tournamentId}/poster.jpg`
  );
  await uploadBytes(storageRef, blob, { contentType });
  return getDownloadURL(storageRef);
}
