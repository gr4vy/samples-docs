import fs from "fs";
import { Gr4vy, withToken } from "@gr4vy/sdk";

const privateKey = fs.readFileSync("private_key.pem", "utf8");

const gr4vy = new Gr4vy({
  id: "example",
  server: "sandbox",
  merchantAccountId: "default",
  bearerAuth: withToken({ privateKey }),
});

const transactionId = process.argv[2];

// docs:start
const transaction = await gr4vy.transactions.get(transactionId);
console.log(transaction.status);
// docs:end
