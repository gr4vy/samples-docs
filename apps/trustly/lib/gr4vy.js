import { Gr4vy, withToken } from "@gr4vy/sdk";
import fs from "node:fs";

// config.json is gitignored: copy config.json.example and set your values.
export const config = JSON.parse(fs.readFileSync("config.json", "utf8"));

export const apiUrl =
  config.server === "production"
    ? `https://api.${config.id}.gr4vy.app`
    : `https://api.sandbox.${config.id}.gr4vy.app`;

export const gr4vy = new Gr4vy({
  server: config.server,
  id: config.id,
  merchantAccountId: config.merchantAccountId,
  bearerAuth: withToken({
    privateKey: fs.readFileSync("private_key.pem", "utf8"),
  }),
});
