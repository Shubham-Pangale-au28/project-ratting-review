const express = require("express");
const { query } = require("express-validator");
const {
  getCategoryAverageRating,
  getDiscountDistribution,
  getFilterOptions,
  getOverview,
  getProducts,
  getProductsPerCategory,
  getTopReviewedProducts,
} = require("../controllers/productController");
const { validateRequest } = require("../middleware/validateRequest");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

const commonQueryValidation = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be at least 1"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
  query("search").optional().isLength({ max: 200 }).withMessage("search is too long"),
  query("category").optional().isLength({ max: 100 }).withMessage("category is too long"),
  query("reviewStatus")
    .optional()
    .isIn(["all", "positive", "neutral", "negative", "withReviews", "withoutReviews", "unreviewed"])
    .withMessage("reviewStatus is invalid"),
];

router.get("/", commonQueryValidation, validateRequest, asyncHandler(getProducts));
router.get("/filters", asyncHandler(getFilterOptions));
router.get("/analytics/overview", commonQueryValidation, validateRequest, asyncHandler(getOverview));
router.get("/analytics/products-per-category", commonQueryValidation, validateRequest, asyncHandler(getProductsPerCategory));
router.get("/analytics/top-reviewed-products", commonQueryValidation, validateRequest, asyncHandler(getTopReviewedProducts));
router.get("/analytics/discount-distribution", commonQueryValidation, validateRequest, asyncHandler(getDiscountDistribution));
router.get("/analytics/category-average-rating", commonQueryValidation, validateRequest, asyncHandler(getCategoryAverageRating));

module.exports = router;
