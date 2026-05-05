const express = require("express");
const cors = require("cors");
const { frontendUrl } = require("./config/env");
const healthRoutes = require("./routes/healthRoutes");
const importRoutes = require("./routes/importRoutes");
const productRoutes = require("./routes/productRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: frontendUrl,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Product Ratings and Review Analytics API",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/import", importRoutes);
app.use("/api/products", productRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
