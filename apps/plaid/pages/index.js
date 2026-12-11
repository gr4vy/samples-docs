import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import { PlaidLink } from "react-plaid-link";

const call = async (url, body) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `${url}: ${response.status}`);
  return data;
};

const Home = () => {
  const [linkToken, setLinkToken] = useState(null);
  const [status, setStatus] = useState("Creating a Plaid Link token...");
  const [linked, setLinked] = useState(false);
  // React runs effects twice in development (Strict Mode): fetch one token.
  const started = useRef(false);

  // 1. Our server creates a Plaid Link token through Gr4vy.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    call("/api/session")
      .then(({ linkToken }) => {
        setLinkToken(linkToken);
        setStatus(null);
      })
      .catch((err) => setStatus(`Error: ${err.message}`));
  }, []);

  // 2. Plaid Link connects the bank account. 3. Our server creates the
  // transaction with the public token and the account the buyer picked.
  const onSuccess = (token, metadata) => {
    setLinked(true);
    setStatus("Creating the transaction...");
    call("/api/transaction", { token, accountId: metadata.accounts?.[0]?.id })
      .then((tx) => setStatus(`Transaction ${tx.id}: ${tx.status}`))
      .catch((err) => setStatus(`Error: ${err.message}`));
  };

  return (
    <>
      <Head>
        <title>Plaid sample</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        {linkToken && !linked && (
          <PlaidLink token={linkToken} onSuccess={onSuccess}>
            Link your bank account
          </PlaidLink>
        )}
        {status && <p>{status}</p>}
      </main>
    </>
  );
};

export default Home;
