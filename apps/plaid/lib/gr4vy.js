import { Gr4vy, withToken } from "@gr4vy/sdk";
import fs from "node:fs";

// config.json is gitignored: copy config.json.example and set your values.
// It is read when the server starts, not at build time.
export const config = JSON.parse(fs.readFileSync("config.json", "utf8"));

export const gr4vy = new Gr4vy({
  id: config.id,
  server: config.server,
  merchantAccountId: config.merchantAccountId,
  bearerAuth: withToken({
    privateKey: fs.readFileSync("private_key.pem", "utf8"),
  }),
});
