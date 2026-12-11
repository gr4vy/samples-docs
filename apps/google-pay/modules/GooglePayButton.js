import { useEffect, useRef } from "react";

// Renders Google's button, following Google's tutorial:
// https://developers.google.com/pay/api/web/guides/tutorial

const baseRequest = { apiVersion: 2, apiVersionMinor: 0 };

const baseCardPaymentMethod = {
  type: "CARD",
  parameters: {
    allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
    allowedCardNetworks: ["AMEX", "MASTERCARD", "VISA"],
  },
};

// Google wants the price in major units: 1299 USD cents is "12.99", 1299 JPY is
// "1299". The currency's own number of decimals says which.
const formatPrice = (amount, currency) => {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency })
    .resolvedOptions().maximumFractionDigits;
  return (amount / 10 ** digits).toFixed(digits);
};

const GooglePayButton = ({ session, onPaymentData }) => {
  const ref = useRef(null);
  const callback = useRef(onPaymentData);
  callback.current = onPaymentData;

  useEffect(() => {
    const client = new window.google.payments.api.PaymentsClient({
      environment: session.environment,
    });

    // Google encrypts the card for Gr4vy, the gateway.
    const cardPaymentMethod = {
      ...baseCardPaymentMethod,
      tokenizationSpecification: {
        type: "PAYMENT_GATEWAY",
        parameters: {
          gateway: "gr4vy",
          gatewayMerchantId: session.gatewayMerchantId,
        },
      },
    };

    const onClick = () =>
      client
        .loadPaymentData({
          ...baseRequest,
          allowedPaymentMethods: [cardPaymentMethod],
          transactionInfo: {
            totalPriceStatus: "FINAL",
            totalPrice: formatPrice(session.amount, session.currency),
            currencyCode: session.currency,
            countryCode: session.country,
          },
          // Authorizes the button on your domain: the domain must match the
          // one sent to the session API.
          merchantInfo: {
            authJwt: session.authJwt,
            merchantId: "BCR2DN4T7C3KX6DY", // Identifies Gr4vy to Google.
            merchantName: "Sample",
            merchantOrigin: session.domain,
          },
        })
        .then((paymentData) => callback.current(paymentData))
        .catch((err) => {
          if (err.statusCode !== "CANCELED") console.error(err);
        });

    let cancelled = false;
    client
      .isReadyToPay({ ...baseRequest, allowedPaymentMethods: [baseCardPaymentMethod] })
      .then(({ result }) => {
        if (!result || cancelled) return;
        ref.current?.replaceChildren(
          client.createButton({ onClick, allowedPaymentMethods: [baseCardPaymentMethod] }),
        );
      })
      .catch(console.error);

    return () => {
      cancelled = true;
      ref.current?.replaceChildren();
    };
  }, [session]);

  return <div ref={ref} />;
};

export default GooglePayButton;
