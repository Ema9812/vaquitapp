"use server";

import { createSingleProductPreference } from "@/lib/mercadopago";
import { createPurchase } from "@/lib/purchases";
import { redirect } from "next/navigation";

export async function donateAction(data: FormData) {
  const name = data.get("name") as string;
  const message = data.get("message") as string;
  const amount = Number(data.get("amount"));

  // validamos también en el servidor: el form se puede saltear
  // (por ejemplo, mandando el pedido a mano)
  if (!name || !name.trim()) {
    throw new Error("El nombre es obligatorio");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("El monto tiene que ser un número mayor a 0");
  }

  const newPurchId = await createPurchase({
    from: name,
    amount,
    message: message,
  });

  const newPref = await createSingleProductPreference({
    productName: "Donation",
    productDescription: message as string,
    productId: newPurchId,
    productPrice: amount,
    transactionId: newPurchId,
  });
  redirect(newPref.init_point);
}