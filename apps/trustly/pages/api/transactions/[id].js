import { gr4vy } from "@/lib/gr4vy";

// Returns a transaction's status, which the page shows when the buyer returns.
export default async function handler(request, response) {
  try {
    const transaction = await gr4vy.transactions.get(request.query.id);
    response.status(200).json({ id: transaction.id, status: transaction.status });
  } catch (err) {
    console.error("transactions.get failed:", err);
    response.status(500).json({ error: String(err?.message ?? err) });
  }
}
