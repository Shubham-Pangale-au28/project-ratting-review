const db = require("../config/db");
const { buildProductAggregate, mapRow, parseWorkbook } = require("../services/importService");

async function importProducts(req, res) {
  if (!req.file) {
    return res.status(400).json({
      message: "Please upload a CSV or Excel file",
    });
  }

  const mode = req.body.mode === "append" ? "append" : "replace";
  const { rows, sheetName } = await parseWorkbook(req.file.buffer, req.file.originalname);
  const mappedRows = rows.map(mapRow);
  const { products, skippedRows } = buildProductAggregate(mappedRows, req.file.originalname);

  if (products.length === 0) {
    return res.status(400).json({
      message: "No valid product rows were found in the uploaded file",
    });
  }

  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    if (mode === "replace") {
      await client.query("TRUNCATE TABLE reviews, products RESTART IDENTITY CASCADE");
    }

    let insertedReviews = 0;

    for (const product of products) {
      const productInsertResult = await client.query(
        `
          INSERT INTO products (
            product_key,
            external_id,
            product_name,
            category,
            brand,
            price,
            discount_percentage,
            final_price,
            rating,
            review_count,
            sales_count,
            review_status,
            review_excerpt,
            source_file_name,
            raw_data
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
          )
          ON CONFLICT (product_key) DO UPDATE SET
            external_id = EXCLUDED.external_id,
            product_name = EXCLUDED.product_name,
            category = EXCLUDED.category,
            brand = EXCLUDED.brand,
            price = EXCLUDED.price,
            discount_percentage = EXCLUDED.discount_percentage,
            final_price = EXCLUDED.final_price,
            rating = EXCLUDED.rating,
            review_count = EXCLUDED.review_count,
            sales_count = EXCLUDED.sales_count,
            review_status = EXCLUDED.review_status,
            review_excerpt = EXCLUDED.review_excerpt,
            source_file_name = EXCLUDED.source_file_name,
            raw_data = EXCLUDED.raw_data,
            updated_at = NOW()
          RETURNING id
        `,
        [
          product.productKey,
          product.externalId,
          product.productName,
          product.category,
          product.brand,
          product.price,
          product.discountPercentage,
          product.finalPrice,
          product.rating,
          product.reviewCount,
          product.salesCount,
          product.reviewStatus,
          product.reviewExcerpt,
          product.sourceFileName,
          JSON.stringify(product.rawData || {}),
        ]
      );

      const productId = productInsertResult.rows[0].id;
      await client.query("DELETE FROM reviews WHERE product_id = $1", [productId]);

      for (const review of product.reviews) {
        await client.query(
          `
            INSERT INTO reviews (
              product_id,
              review_title,
              review_text,
              rating,
              review_status,
              review_date,
              reviewer_name,
              helpful_votes,
              raw_data
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          `,
          [
            productId,
            review.reviewTitle,
            review.reviewText,
            review.rating,
            review.reviewStatus,
            review.reviewDate,
            review.reviewerName,
            review.helpfulVotes,
            JSON.stringify(review.rawData || {}),
          ]
        );
        insertedReviews += 1;
      }
    }

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Data imported successfully",
      meta: {
        mode,
        sourceFileName: req.file.originalname,
        sheetName,
        importedProducts: products.length,
        importedReviews: insertedReviews,
        skippedRows,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  importProducts,
};
