import { config, gr4vy } from "@/lib/gr4vy";

// Fetches a Google Pay session for your domain: the gateway merchant ID for
// Google's tokenization specification, and a token that authorizes the button
// to run on the domain. The page also needs the domain, the price and the
// environment, so this returns them from config.json.
export default async function handler(request, response) {
  if (request.method !== "POST") return response.status(405).end();
  try {
    const session = await gr4vy.digitalWallets.sessions.googlePay({
      originDomain: config.domain,
    });
    response.status(200).json({
      gatewayMerchantId: session.gatewayMerchantId,
      authJwt: session.token,
      domain: config.domain,
      environment: config.server === "production" ? "PRODUCTION" : "TEST",
      amount: config.amount,
      currency: config.currency,
      country: config.country,
    });
  } catch (err) {
    console.error("Google Pay session failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
