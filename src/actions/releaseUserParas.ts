import {
  collection,
  query,
  where,
  getDocs,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";

/**
 * Releases all paras owned by a user by setting owner to null and status to "free".
 * Uses a Firestore batch write for atomicity.
 *
 * @param uid - The user ID whose paras should be released
 * @returns Promise<void>
 *
 * @example
 * ```ts
 * // In an admin panel:
 * await releaseUserParas("user_123");
 * ```
 */
export async function releaseUserParas(uid: string): Promise<void> {
  // Query all paras where owner.uid matches the given uid
  const q = query(collection(db, "paras"), where("owner.uid", "==", uid));

  const snapshot = await getDocs(q);

  // If user owns no paras, exit early (no-op)
  if (snapshot.empty) {
    return;
  }

  // Create a batch write (max 500 operations, we have max 30 paras)
  const batch = writeBatch(db);

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    // Only update if actually occupied to avoid unnecessary writes
    // (defensive check in case data is already in a free state)
    if (data.status === "occupied" && data.owner?.uid === uid) {
      batch.update(doc.ref, {
        status: "free",
        owner: null,
        updatedAt: serverTimestamp(),
      });
    }
  });

  // Commit all updates atomically (may be zero if all were already free)
  await batch.commit();
}
