const express = require("express");
const multer = require("multer");
const { body } = require("express-validator");
const { importProducts } = require("../controllers/importController");
const { asyncHandler } = require("../utils/asyncHandler");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter(req, file, cb) {
    const allowedExtensions = [".csv", ".xlsx"];
    const isAllowed = allowedExtensions.some((extension) => file.originalname.toLowerCase().endsWith(extension));

    if (!isAllowed) {
      const error = new Error("Only CSV and XLSX files are supported");
      error.statusCode = 400;
      return cb(error);
    }

    return cb(null, true);
  },
});

router.post(
  "/",
  upload.single("file"),
  body("mode").optional().isIn(["replace", "append"]).withMessage("mode must be replace or append"),
  validateRequest,
  asyncHandler(importProducts)
);

module.exports = router;
