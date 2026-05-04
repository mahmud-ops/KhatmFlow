import admin from "firebase-admin";
import serviceAccount from "../serviceAccountKey.json";

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

const db = admin.firestore();

async function seedParas() {
  const batch = db.batch();

  for (let i = 1; i <= 30; i++) {
    const ref = db.collection("paras").doc(String(i));

    batch.set(ref, {
      paraId: i,
      status: "free",
      owner: null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
  console.log("30 paras created");
}

seedParas();