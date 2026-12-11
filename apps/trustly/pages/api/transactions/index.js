import { apiUrl, config, gr4vy } from "@/lib/gr4vy";

// Creates a Trustly transaction for the direct web integration. Returns the
// transaction ID and the short-lived session token, which the browser
// exchanges for Trustly's establish data directly with the Gr4vy API.
export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).end();
  const { amount, country, currency } = config;
  const proto = request.headers["x-forwarded-proto"] ?? "http";
  try {
    const transaction = await gr4vy.transactions.create({
      amount,
      country,
      currency,
      intent: "capture",
      integrationClient: "web",
      paymentMethod: {
        method: "trustly",
        country,
        currency,
        // Gr4vy sends the buyer back here with ?transaction_id=... appended.
        redirectUrl: `${proto}://${request.headers.host}/`,
      },
    });
    response.status(200).json({ id: transaction.id, sessionToken: transaction.sessionToken, apiUrl });
  } catch (err) {
    console.error("transactions.create failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
