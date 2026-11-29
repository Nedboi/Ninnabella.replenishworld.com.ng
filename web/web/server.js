// Custom Next.js server for cPanel "Setup Node.js App" (Passenger).
// Uses the production build (.next) created by `npm run build`.
const { createServer } = require("http");
const next = require("next");

const port = process.env.PORT || 3000;
const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port, "0.0.0.0", () => {
    console.log(`> Ninnabella ready on http://0.0.0.0:${port}`);
  });
});