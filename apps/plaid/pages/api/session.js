import { gr4vy } from "@/lib/gr4vy";

// Creates a Plaid Link token for the page. The session response is Plaid's own
// shape, so the SDK returns it untyped in `responseBody`.
export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).end();
  try {
    const result = await gr4vy.paymentServiceDefinitions.session(
      {
        action: "create-link-token",
        // To override your dashboard settings for this token, add a payload:
        // payload: { products: ["auth"], optional_products: [] },
      },
      "plaid-bank",
    );
    const linkToken = result.responseBody?.link_token;
    if (!linkToken) {
      return response.status(502).json({ error: `No link token in the session (status: ${result.status})` });
    }
    response.status(200).json({ linkToken });
  } catch (err) {
    console.error("session failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
