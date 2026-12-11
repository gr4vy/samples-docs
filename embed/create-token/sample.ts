import fs from "fs";
import { Gr4vy, getEmbedTokenWithCheckoutSession, withToken } from "@gr4vy/sdk";

const privateKey = fs.readFileSync("private_key.pem", "utf8");

const gr4vy = new Gr4vy({
  id: "example",
  server: "sandbox",
  merchantAccountId: "default",
  bearerAuth: withToken({ privateKey }),
});

const token = await getEmbedTokenWithCheckoutSession({
  client: gr4vy,
  privateKey,
  embedParams: {
    amount: 1299,
    currency: "AUD",
  },
});

console.log(token);
