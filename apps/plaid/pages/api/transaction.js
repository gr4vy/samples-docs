import { config, gr4vy } from "@/lib/gr4vy";

// Creates a transaction with the public token from Plaid Link. The price is set
// here, not by the browser.
export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).end();
  const { token, accountId } = request.body ?? {};
  if (typeof token !== "string") return response.status(400).json({ error: "token is required" });
  try {
    const transaction = await gr4vy.transactions.create({
      amount: 1299,
      currency: "USD",
      country: "US",
      intent: "capture",
      // The bank processor connection that makes the payment, such as Plaid
      // Transfer, not the Plaid connection.
      paymentServiceId: config.paymentServiceId,
      paymentMethod: {
        method: "plaid",
        token,
        // The account the buyer picked in Plaid Link. Required when the
        // identity product is off.
        ...(typeof accountId === "string" ? { accountId } : {}),
      },
      // Required when the identity product is off:
      // buyer: { billingDetails: { firstName: "John", lastName: "Doe" } },
    });
    response.status(200).json({ id: transaction.id, status: transaction.status });
  } catch (err) {
    console.error("transactions.create failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
