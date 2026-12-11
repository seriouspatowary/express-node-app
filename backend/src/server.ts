import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

if (!process.env.WEBHOOK_SECRET) {
  throw new Error("WEBHOOK_SECRET is required");
}

const server = app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});

process.on("SIGINT", () => {
  server.close(() => {
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  server.close(() => {
    process.exit(0);
  });
});