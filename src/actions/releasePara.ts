import { doc, runTransaction } from "firebase/firestore";
import { db } from "../lib/firebase";

export async function releasePara(paraId: number, user: any) {
  const ref = doc(db, "paras", String(paraId));

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref);

    if (!snap.exists()) throw new Error("Para not found");

    const data = snap.data();

    if (data.status !== "occupied") {
      throw new Error("Already free");
    }

    if (data.owner?.uid !== user.uid) {
      throw new Error("Not your para");
    }

    transaction.update(ref, {
      status: "free",
      owner: null,
      updatedAt: new Date(),
    });
  });
}