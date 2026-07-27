import 'dotenv/config';

import app from './src/app.js';

// Vercel detects this default export and turns the Express app into one
// serverless function. The local listener lives in scripts/dev.js.
export default app;
