import { firestore } from "./firestore";

const collection = firestore.collection("purchases");

export type Purchase = {
  id: string;
  from: string;
  amount: number;
  message: string;
  date: Date;
  status: string;
};

export async function getConfirmedPayments(): Promise<Purchase[]> {
  const snap = await collection.where("status", "==", "confirmed").get();

  const purchases = snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      from: data.from,
      amount: data.amount,
      message: data.message,
      // Firestore guarda las fechas como Timestamp, las pasamos a Date
      date: data.date.toDate(),
      status: data.status,
    };
  });

  // ordenamos de la más nueva a la más vieja
  return purchases.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export async function createPurchase(
  newPurchInput: Pick<Purchase, "from" | "amount" | "message">
): Promise<string> {
  const ref = await collection.add({
    ...newPurchInput,
    date: new Date(),
    status: "pending",
  });
  // el id que genera Firestore es el que viaja como external_reference a MP
  return ref.id;
}

export async function confirmPurchase(purchaseId: string) {
  await collection.doc(purchaseId).update({ status: "confirmed" });
  console.log(`Purchase ${purchaseId} confirmed`);
  return true;
}
