import "dotenv/config";
import { app } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

async function start() {
  await connectDatabase();
  const server = app.listen(port, () => console.log(`LabReserve API listening on http://localhost:${port}`));

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Unable to start API", error);
  process.exit(1);
});
