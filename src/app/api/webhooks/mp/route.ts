import { getPaymentById, WebhokPayload } from "@/lib/mercadopago";
import { confirmPurchase } from "@/lib/purchases";

export async function POST(request: Request) {
  const body: WebhokPayload = await request.json();
  console.log("Webhook received", body);

  try {
    if (body.type === "payment") {
      // no confiamos en el aviso: buscamos el pago en la API de MP
      const mpPayment = await getPaymentById(body.data.id);

      if (mpPayment.status === "approved") {
        console.log(`Payment ${mpPayment.id} approved`);
        const purchaseId = mpPayment.external_reference;

        if (!purchaseId) {
          console.warn(`Payment ${mpPayment.id} sin external_reference`);
        } else {
          await confirmPurchase(purchaseId, {
            paymentId: String(mpPayment.id),
            status: mpPayment.status,
            method: mpPayment.payment_method_id,
            amount: mpPayment.transaction_amount,
            approvedAt: mpPayment.date_approved,
          });
        }
      }
    }
  } catch (error) {
    // por ejemplo: el pago no existe (pasa con "Simular notificación")
    // o la compra ya no está en la base. Lo dejamos registrado en los logs.
    console.error("Error procesando el webhook", error);
  }

  // Se le responde a MP siempre (si o si) para que no vuelva a llamar a este endpoint
  // con el mismo pago, aunque puede suceder
  return Response.json({ received: true });
}