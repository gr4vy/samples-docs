import Head from "next/head";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import GooglePayButton from "@/modules/GooglePayButton";

const call = async (url, method = "GET", body) => {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `${url}: ${response.status}`);
  return data;
};

const RETRY = ["authorization_declined", "authorization_failed"];

const Home = () => {
  const [session, setSession] = useState(null);
  const [googleReady, setGoogleReady] = useState(false);
  const [paid, setPaid] = useState(false);
  const [status, setStatus] = useState("Loading...");
  // React runs effects twice in development (Strict Mode): start once.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // After 3-D Secure, Gr4vy sends the buyer back here with the transaction.
    const returned = new URLSearchParams(window.location.search).get("gr4vy_transaction_id");
    if (returned) {
      setPaid(true);
      call(`/api/transactions/${encodeURIComponent(returned)}`)
        .then((tx) => setStatus(`Transaction ${tx.id}: ${tx.status}`))
        .catch((err) => setStatus(`Error: ${err.message}`));
      return;
    }

    // 1. Our server fetches a Google Pay session through Gr4vy.
    call("/api/session", "POST")
      .then((session) => {
        setSession(session);
        setStatus(null);
      })
      .catch((err) => setStatus(`Error: ${err.message}`));
  }, []);

  // 2. The buyer picks a card in Google Pay. 3. Our server creates the
  // transaction with Google's token.
  const onPaymentData = async (paymentData) => {
    setPaid(true);
    setStatus("Creating the transaction...");
    const { tokenizationData, info } = paymentData.paymentMethodData;
    try {
      const tx = await call("/api/transactions", "POST", {
        token: tokenizationData.token,
        cardSuffix: info?.cardDetails,
        cardNetwork: info?.cardNetwork,
      });
      // 4. If 3-D Secure applies, send the buyer to approve the payment.
      if (tx.status === "buyer_approval_pending" && tx.approvalUrl) {
        window.location.assign(tx.approvalUrl);
        return;
      }
      setStatus(`Transaction ${tx.id}: ${tx.status}`);
      // A declined or failed payment charged nothing: let the buyer try again.
      if (RETRY.includes(tx.status)) setPaid(false);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
      setPaid(false);
    }
  };

  return (
    <>
      <Head>
        <title>Google Pay sample</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Script src="https://pay.google.com/gp/p/js/pay.js" onReady={() => setGoogleReady(true)} />
      <main>
        {session && googleReady && !paid && (
          <GooglePayButton session={session} onPaymentData={onPaymentData} />
        )}
        {status && <p>{status}</p>}
      </main>
    </>
  );
};

export default Home;
