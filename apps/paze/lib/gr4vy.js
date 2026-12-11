import fs from 'fs';
import path from 'path';
import { Gr4vy, withToken } from '@gr4vy/sdk';
import config from '../config.js';

const keyPath = path.join(process.cwd(), 'private_key.pem');

export { config };
export const privateKey = fs.readFileSync(keyPath, 'utf8');

export const gr4vy = new Gr4vy({
  id: config.id,
  server: config.server,
  merchantAccountId: config.merchantAccountId,
  bearerAuth: withToken({ privateKey }),
});
