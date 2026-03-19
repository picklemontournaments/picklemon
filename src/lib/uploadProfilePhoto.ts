/**
 * Upload profile photo to Firebase Storage.
 */
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export async function uploadProfilePhoto(
  uid: string,
  uriOrBlob: string | Blob,
  mimeType?: string
): Promise<string> {
  const blob = typeof uriOrBlob === "string" ? await (await fetch(uriOrBlob)).blob() : uriOrBlob;
  const contentType = mimeType ?? blob.type ?? "image/jpeg";
  const storageRef = ref(storage, `profile-photos/${uid}/avatar.jpg`);
  await uploadBytes(storageRef, blob, { contentType });
  return getDownloadURL(storageRef);
}
