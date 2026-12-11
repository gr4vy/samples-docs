import { config, gr4vy } from "@/lib/gr4vy";

// Creates the transaction with the Google Pay token. The price is set here, not
// by the browser.
export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).end();
  const { token, cardSuffix, cardNetwork } = request.body ?? {};
  if (typeof token !== "string" || !token) {
    return response.status(400).json({ error: "token is required" });
  }
  try {
    const transaction = await gr4vy.transactions.create({
      amount: config.amount,
      currency: config.currency,
      country: config.country,
      paymentMethod: {
        method: "googlepay",
        token,
        // Optional card details from Google, for the dashboard.
        ...(typeof cardSuffix === "string" ? { cardSuffix } : {}),
        ...(typeof cardNetwork === "string" ? { cardScheme: cardNetwork.toLowerCase() } : {}),
        // If 3-D Secure applies, the buyer returns here with
        // ?gr4vy_transaction_id=... appended.
        redirectUrl: config.appUrl,
      },
    });
    response.status(200).json({
      id: transaction.id,
      status: transaction.status,
      // Set when the status is buyer_approval_pending: send the buyer there.
      approvalUrl: transaction.paymentMethod?.approvalUrl,
    });
  } catch (err) {
    console.error("transactions.create failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
