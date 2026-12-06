// Step 1: Import the parts of the module you want to use
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

// Step 2: Initialize the client object
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_TOKEN as string,
  options: { timeout: 5000 },
});

// URL base de la app: en local es localhost, en prod la de Vercel
const BASE_URL = process.env.APP_URL || "localhost:4004";
const IS_LOCAL = BASE_URL.startsWith("localhost");
const PROTOCOL = IS_LOCAL ? "http://" : "https://";

// Step 3: Initialize the API object
const pref = new Preference(client);

type CreatePrefOptions = {
  productName: string;
  productDescription: string;
  productId: string;
  productPrice: number;
  transactionId: string;
};

// recibimos data más generica en esta función
// para abstraer al resto del sistema
// de los detalles de mercado pago
// esto nos permitirá hacer cambios dentro de esta librería
// sin tener que modificar el resto del sistema
export async function createSingleProductPreference(
  options: CreatePrefOptions
) {
  // Todas las opciones en
  // https://www.mercadopago.com.ar/developers/es/reference/preferences/_checkout_preferences/post

  return pref.create({
    body: {
      items: [
        {
          id: options.productId,
          title: options.productName,
          description: options.productDescription,
          quantity: 1,
          currency_id: "ARS",
          unit_price: options.productPrice,
        },
      ],
      // URL de redirección en los distintos casos
      back_urls: {
        success: PROTOCOL + BASE_URL + "/donate/success",
        failure: PROTOCOL + BASE_URL + "/donate/failure",
        pending: PROTOCOL + BASE_URL + "/donate/pending",
      },
      // A dónde avisa MP cuando cambia el estado del pago.
      // En local no lo mandamos: MP no puede llegar a localhost.
      notification_url: IS_LOCAL
        ? undefined
        : PROTOCOL + BASE_URL + "/api/webhooks/mp",
      // Esto puede ser el id o algún otro identificador
      // que te ayude a vincular este pago con el producto más adelante
      external_reference: options.transactionId,
    },
  });
}

export async function getPaymentById(id: string) {
  const payment = new Payment(client);
  return payment.get({ id });
}

export type WebhokPayload = {
  action: string;
  api_version: string;
  data: {
    id: string;
  };
  date_created: string;
  id: number;
  live_mode: boolean;
  type: string;
  user_id: string;
};