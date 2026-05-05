const fs = require("fs/promises");
const path = require("path");
const db = require("../config/db");

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, "../../sql/schema.sql");
  const schemaSql = await fs.readFile(schemaPath, "utf8");
  await db.query(schemaSql);
}

module.exports = {
  initializeDatabase,
};
