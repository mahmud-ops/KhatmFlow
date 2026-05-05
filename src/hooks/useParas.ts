import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { User } from "firebase/auth";

export type Para = {
  paraId: number;
  status: "free" | "occupied";
  owner: null | { uid: string; name: string };
  updatedAt: any;
};

export function useParas(user?: User | null) {
  const [paras, setParas] = useState<Para[]>([]);

  useEffect(() => {
    // Only subscribe to Firestore if user is authenticated
    if (!user) {
      setParas([]);
      return;
    }

    const q = query(collection(db, "paras"), orderBy("paraId"));

    const unsub = onSnapshot(q, (snapshot) => {
      const data: Para[] = snapshot.docs.map((doc) => doc.data() as Para);
      setParas(data);
    }, (error) => {
      console.error("Error fetching paras:", error);
    });

    return () => unsub();
  }, [user]);

  return paras;
}