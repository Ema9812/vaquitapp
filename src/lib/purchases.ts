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

// Datos del pago de Mercado Pago que guardamos junto a la donación (trazabilidad)
export type PaymentInfo = {
  paymentId: string;
  status: string;
  method?: string;
  amount?: number;
  approvedAt?: string;
};

// Devuelve true si confirmó la donación, false si no había nada para confirmar
export async function confirmPurchase(
  purchaseId: string,
  payment: PaymentInfo
): Promise<boolean> {
  const ref = collection.doc(purchaseId);
  const doc = await ref.get();

  // 1. chequeamos que la donación exista antes de tocarla
  if (!doc.exists) {
    console.warn(`Purchase ${purchaseId} no existe, no se confirma nada`);
    return false;
  }

  // 2. MP puede avisar varias veces del mismo pago: si ya está confirmada, no hacemos nada
  if (doc.data().status === "confirmed") {
    console.log(`Purchase ${purchaseId} ya estaba confirmada`);
    return false;
  }

  // 3.
  await ref.update({
    status: "confirmed",
    payment: {
      id: payment.paymentId,
      status: payment.status,
      method: payment.method ?? null,
      amount: payment.amount ?? null,
      approvedAt: payment.approvedAt ? new Date(payment.approvedAt) : null,
    },
    confirmedAt: new Date(),
  });
  console.log(`Purchase ${purchaseId} confirmed (pago ${payment.paymentId})`);
  return true;
}