import {
  doc,
  runTransaction,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export async function occupyPara(paraId: number, user: any) {
  const ref = doc(db, "paras", String(paraId));

  // Step 1: check how many paras user already owns
  const q = query(
    collection(db, "paras"),
    where("owner.uid", "==", user.uid)
  );

  const snapshot = await getDocs(q);

  if (snapshot.size >= 5) {
    throw new Error("Limit reached (max 5)");
  }

  // Step 2: transaction for safe claim
  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref);

    if (!snap.exists()) throw new Error("Para not found");

    const data = snap.data();

    if (data.status === "occupied") {
      throw new Error("Already taken");
    }

    transaction.update(ref, {
      status: "occupied",
      owner: {
        uid: user.uid,
        name: user.displayName,
      },
      updatedAt: new Date(),
    });
  });
}