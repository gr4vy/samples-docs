import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const loadScript = (url) =>
  new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${url}`));
    document.head.appendChild(script);
  });

const call = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${options?.method ?? "GET"} ${url.split("?")[0]}: ${response.status}`);
  return response.json();
};

// 1. Our server creates the transaction (it needs the private key).
// 2. The browser exchanges the session token for Trustly's establish data.
// 3. The page loads Trustly's script and opens its bank widget.
// 4. Gr4vy sends the buyer back to this page with ?transaction_id=...
const startTrustly = async () => {
  const { id, sessionToken, apiUrl } = await call("/api/transactions", { method: "POST" });
  const { session_data } = await call(
    `${apiUrl}/transactions/${id}/session?token=${encodeURIComponent(sessionToken)}`,
    { method: "POST" },
  );
  const { establishData, baseUrl } = session_data;
  await loadScript(`${baseUrl}/start/scripts/trustly.js?accessId=${establishData.accessId}`);
  const method = establishData.paymentType === "Verification" ? "establish" : "selectBankWidget";
  window.Trustly[method](establishData, {
    hideCloseButton: true,
    dragAndDrop: true,
    widgetContainerId: "component",
  });
};

const Home = () => {
  const [status, setStatus] = useState(null);
  // React runs effects twice in development (Strict Mode): start only once,
  // or the page creates two transactions.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const transactionId = new URLSearchParams(window.location.search).get("transaction_id");
    const run = transactionId
      ? call(`/api/transactions/${encodeURIComponent(transactionId)}`).then((tx) =>
          setStatus(`Transaction ${tx.id}: ${tx.status}`),
        )
      : startTrustly();
    run.catch((err) => setStatus(`Error: ${err.message}`));
  }, []);

  return (
    <>
      <Head>
        <title>Trustly direct web sample</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        {status && <p>{status}</p>}
        <div id="component"></div>
      </main>
    </>
  );
};

export default Home;
