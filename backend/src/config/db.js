const { Pool } = require("pg");
const { databaseUrl } = require("./env");

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const pool = new Pool({
  connectionString: databaseUrl,
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
