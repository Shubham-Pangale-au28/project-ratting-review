const app = require("./app");
const { port } = require("./config/env");
const { initializeDatabase } = require("./services/databaseService");

async function startServer() {
  await initializeDatabase();

  app.listen(port, () => {
    console.log(`Backend server listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start backend server", error);
  process.exit(1);
});
