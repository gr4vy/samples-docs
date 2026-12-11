// Local development without a public URL: read Stripe events from the API and feed them
// to the same handler the webhook endpoint uses. Production uses /webhooks/stripe.
import { stripe } from "../src/clients.ts";
import { handleStripeEvent, HANDLED_EVENTS } from "../src/events.ts";

const seen = new Set<string>();
let since = Math.floor(Date.now() / 1000) - 60;
console.log("Polling Stripe events. Ctrl+C to stop.");
for (;;) {
  // Stripe lists newest first: read every page, then handle the oldest first.
  const events = [];
  for await (const event of stripe.events.list({ created: { gte: since }, types: [...HANDLED_EVENTS], limit: 100 })) {
    events.push(event);
  }
  for (const event of events.reverse()) {
    if (seen.has(event.id)) continue;
    seen.add(event.id);
    since = Math.max(since, event.created - 5);
    console.log(await handleStripeEvent(event).catch((error) => `${event.id} failed: ${error.message}`));
  }
  await new Promise((resolve) => setTimeout(resolve, 3_000));
}
