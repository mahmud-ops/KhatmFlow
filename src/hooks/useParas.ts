import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";

export type Para = {
  paraId: number;
  status: "free" | "occupied";
  owner: null | { uid: string; name: string };
  updatedAt: any;
};

export function useParas() {
  const [paras, setParas] = useState<Para[]>([]);

  useEffect(() => {
    const q = query(collection(db, "paras"), orderBy("paraId"));

    const unsub = onSnapshot(q, (snapshot) => {
      const data: Para[] = snapshot.docs.map((doc) => doc.data() as Para);
      setParas(data);
    });

    return () => unsub();
  }, []);

  return paras;
}