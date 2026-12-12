#!/usr/bin/env node
// `npm start`: serve out/ on :4173 with the same security headers as vercel.json.
import { serve, PORT } from "./lib.mjs";
await serve();
console.log(`Serving out/ at http://localhost:${PORT} with production headers`);
