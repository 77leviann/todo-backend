import 'dotenv/config';

import app from '../src/app.js';

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`Todo API running at http://localhost:${port}`);
  console.log(`Swagger UI available at http://localhost:${port}/api-docs`);
});
