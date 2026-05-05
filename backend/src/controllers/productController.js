const { query } = require("../config/db");
const { REVIEW_FILTER_OPTIONS } = require("../utils/constants");
const { buildProductFilterClause, buildHistogramBuckets } = require("../services/productQueryService");

async function getProducts(req, res) {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const offset = (page - 1) * limit;
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };

  const { whereClause, values, nextIndex } = buildProductFilterClause(filters);

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM products ${whereClause}`, values);
  const dataResult = await query(
    `
      SELECT
        id,
        external_id AS "externalId",
        product_name AS "productName",
        category,
        brand,
        price,
        discount_percentage AS "discountPercentage",
        final_price AS "finalPrice",
        rating,
        review_count AS "reviewCount",
        sales_count AS "salesCount",
        review_status AS "reviewStatus",
        review_excerpt AS "reviewExcerpt",
        source_file_name AS "sourceFileName",
        created_at AS "createdAt"
      FROM products
      ${whereClause}
      ORDER BY review_count DESC, rating DESC NULLS LAST, product_name ASC
      LIMIT $${nextIndex}
      OFFSET $${nextIndex + 1}
    `,
    [...values, limit, offset]
  );

  res.json({
    data: dataResult.rows,
    meta: {
      page,
      limit,
      total: countResult.rows[0].total,
      totalPages: Math.max(Math.ceil(countResult.rows[0].total / limit), 1),
    },
  });
}

async function getFilterOptions(req, res) {
  const categoryResult = await query(
    `
      SELECT category, COUNT(*)::int AS count
      FROM products
      GROUP BY category
      ORDER BY category ASC
    `
  );

  res.json({
    categories: categoryResult.rows,
    reviewOptions: REVIEW_FILTER_OPTIONS,
  });
}

async function getOverview(req, res) {
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };
  const { whereClause, values } = buildProductFilterClause(filters);
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS "totalProducts",
        COUNT(*) FILTER (WHERE review_count > 0)::int AS "productsWithReviews",
        COALESCE(ROUND(AVG(rating)::numeric, 2), 0) AS "averageRating",
        COALESCE(SUM(review_count), 0)::int AS "totalReviews",
        COALESCE(ROUND(AVG(discount_percentage)::numeric, 2), 0) AS "averageDiscount"
      FROM products
      ${whereClause}
    `,
    values
  );

  res.json(result.rows[0]);
}

async function getProductsPerCategory(req, res) {
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };
  const { whereClause, values } = buildProductFilterClause(filters);
  const result = await query(
    `
      SELECT category AS label, COUNT(*)::int AS value
      FROM products
      ${whereClause}
      GROUP BY category
      ORDER BY value DESC, label ASC
    `,
    values
  );

  res.json(result.rows);
}

async function getTopReviewedProducts(req, res) {
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };
  const { whereClause, values, nextIndex } = buildProductFilterClause(filters);
  const limit = Math.min(Number(req.query.limit || 8), 20);
  const result = await query(
    `
      SELECT product_name AS label, review_count AS value
      FROM products
      ${whereClause}
      ORDER BY review_count DESC, rating DESC NULLS LAST, product_name ASC
      LIMIT $${nextIndex}
    `,
    [...values, limit]
  );

  res.json(result.rows);
}

async function getDiscountDistribution(req, res) {
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };
  const { whereClause, values } = buildProductFilterClause(filters);
  const discountWhereClause = whereClause
    ? `${whereClause} AND discount_percentage IS NOT NULL`
    : "WHERE discount_percentage IS NOT NULL";
  const result = await query(
    `
      SELECT discount_percentage AS "discountPercentage"
      FROM products
      ${discountWhereClause}
    `,
    values
  );

  const buckets = buildHistogramBuckets(10).map((bucket) => ({
    label: bucket.label,
    value: 0,
  }));

  result.rows.forEach((row) => {
    const discount = Number(row.discountPercentage);
    if (!Number.isFinite(discount)) {
      return;
    }

    const index = Math.min(Math.floor(discount / 10), buckets.length - 1);
    buckets[index].value += 1;
  });

  res.json(buckets);
}

async function getCategoryAverageRating(req, res) {
  const filters = {
    search: req.query.search?.trim(),
    category: req.query.category?.trim(),
    reviewStatus: req.query.reviewStatus?.trim(),
  };
  const { whereClause, values } = buildProductFilterClause(filters);
  const result = await query(
    `
      SELECT category AS label, COALESCE(ROUND(AVG(rating)::numeric, 2), 0) AS value
      FROM products
      ${whereClause}
      GROUP BY category
      ORDER BY value DESC, label ASC
    `,
    values
  );

  res.json(result.rows);
}

module.exports = {
  getCategoryAverageRating,
  getDiscountDistribution,
  getFilterOptions,
  getOverview,
  getProducts,
  getProductsPerCategory,
  getTopReviewedProducts,
};
