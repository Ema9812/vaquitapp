import { firestore } from "./firestore";

export type Campaign = {
  title: string;
  description: string;
  amount: number;
  image: string;
};

// La campaña vive en Firestore: colección "campaigns", documento "main"
export async function getCampaign(): Promise<Campaign> {
  const doc = await firestore.collection("campaigns").doc("main").get();

  if (!doc.exists) {
    throw new Error(
      'No existe la campaña en Firestore. Creá el documento "main" en la colección "campaigns".'
    );
  }

  const data = doc.data();

  return {
    title: data.title,
    // desde la consola de Firebase el salto de línea se escribe como \n (texto),
    // acá lo convertimos a un salto de línea real
    description: data.description.replace(/\\n/g, "\n"),
    amount: data.amount,
    image: data.image,
  };
}
