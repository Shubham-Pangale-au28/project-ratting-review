const path = require("path");
const { parse } = require("csv-parse");
const ExcelJS = require("exceljs");
const { COLUMN_ALIASES } = require("../utils/constants");
const {
  clamp,
  normalizeDate,
  normalizeHeader,
  toInteger,
  toNullableString,
  toNumber,
} = require("../utils/formatters");
const { getReviewStatus } = require("../utils/review");

function hasExpectedHeaders(cells) {
  const normalized = cells.map((cell) => normalizeHeader(cell)).filter(Boolean);
  const requiredHeaders = ["product id", "product name", "category"];
  const supportedHeaders = [
    "discounted price",
    "actual price",
    "discount percentage",
    "rating",
    "rating count",
    "review title",
    "review content",
    "user name",
  ];

  const requiredMatches = requiredHeaders.filter((header) => normalized.includes(header)).length;
  const supportedMatches = supportedHeaders.filter((header) => normalized.includes(header)).length;

  return requiredMatches >= 3 && supportedMatches >= 3;
}

function normalizeCategory(value) {
  const raw = toNullableString(value);
  if (!raw) {
    return "Uncategorized";
  }

  const [primaryCategory] = raw
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  return primaryCategory || raw;
}

function normalizeDiscountPercentage(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const percentage = value <= 1 ? value * 100 : value;
  return clamp(percentage, 0, 100);
}

function extractExcelCellText(cell) {
  if (!cell) {
    return "";
  }

  const value = cell.value;

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value).trim();
  }

  if (value.text && typeof value.text === "string") {
    return value.text.trim();
  }

  if (value.text && value.text.richText && Array.isArray(value.text.richText)) {
    return value.text.richText
      .map((part) => String(part.text || ""))
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }

  if (value.richText && Array.isArray(value.richText)) {
    return value.richText
      .map((part) => String(part.text || ""))
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }

  if (cell.text) {
    return String(cell.text).trim();
  }

  return String(value).trim();
}

async function parseWorkbook(buffer, originalName) {
  const extension = path.extname(String(originalName || "")).toLowerCase();

  if (extension === ".csv") {
    const rows = await new Promise((resolve, reject) => {
      parse(
        buffer.toString("utf8"),
        {
          columns: true,
          skip_empty_lines: true,
          bom: true,
          trim: true,
        },
        (error, output) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(output);
        }
      );
    });

    if (!Array.isArray(rows) || rows.length === 0) {
      const error = new Error("The uploaded CSV file does not contain any data rows");
      error.statusCode = 400;
      throw error;
    }

    return {
      rows,
      sheetName: "CSV Import",
    };
  }

  if (extension === ".xlsx") {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      const error = new Error("The uploaded Excel file does not contain any worksheets");
      error.statusCode = 400;
      throw error;
    }

    let headerRowNumber = 1;
    let headers = [];

    for (let rowNumber = 1; rowNumber <= Math.min(worksheet.rowCount, 5); rowNumber += 1) {
      const candidateHeaders = [];
      worksheet.getRow(rowNumber).eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        candidateHeaders[columnNumber - 1] = extractExcelCellText(cell);
      });

      if (hasExpectedHeaders(candidateHeaders)) {
        headerRowNumber = rowNumber;
        headers = candidateHeaders;
        break;
      }
    }

    if (headers.length === 0) {
      const fallbackHeaders = [];
      worksheet.getRow(headerRowNumber).eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        fallbackHeaders[columnNumber - 1] = extractExcelCellText(cell);
      });
      headers = fallbackHeaders;
    }

    const rows = [];
    for (let rowNumber = headerRowNumber + 1; rowNumber <= worksheet.rowCount; rowNumber += 1) {
      const row = worksheet.getRow(rowNumber);
      const values = {};
      let hasData = false;

      headers.forEach((header, index) => {
        if (!header) {
          return;
        }

        const cellText = extractExcelCellText(row.getCell(index + 1));
        values[header] = cellText;
        if (cellText) {
          hasData = true;
        }
      });

      if (hasData) {
        rows.push(values);
      }
    }

    if (rows.length === 0) {
      const error = new Error("The uploaded Excel file does not contain any data rows");
      error.statusCode = 400;
      throw error;
    }

    return {
      rows,
      sheetName: worksheet.name,
    };
  }

  const error = new Error("Only CSV and XLSX files are supported");
  error.statusCode = 400;
  throw error;
}

function buildAliasLookup(row) {
  const lookup = new Map();

  Object.keys(row).forEach((key) => {
    lookup.set(normalizeHeader(key), key);
  });

  return lookup;
}

function getFieldValue(row, lookup, aliases) {
  for (const alias of aliases) {
    const actualKey = lookup.get(normalizeHeader(alias));
    if (actualKey && row[actualKey] !== undefined && row[actualKey] !== null && row[actualKey] !== "") {
      return row[actualKey];
    }
  }

  return null;
}

function mapRow(row) {
  const lookup = buildAliasLookup(row);
  const price = toNumber(getFieldValue(row, lookup, COLUMN_ALIASES.price));
  const discountPercentage = normalizeDiscountPercentage(
    toNumber(getFieldValue(row, lookup, COLUMN_ALIASES.discountPercentage))
  );
  const finalPriceValue = toNumber(getFieldValue(row, lookup, COLUMN_ALIASES.finalPrice));
  const derivedFinalPrice =
    finalPriceValue !== null
      ? finalPriceValue
      : price !== null && discountPercentage !== null
        ? price - (price * clamp(discountPercentage, 0, 100)) / 100
        : null;

  const rating = toNumber(getFieldValue(row, lookup, COLUMN_ALIASES.rating));
  const productName = toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.productName));
  const category = normalizeCategory(getFieldValue(row, lookup, COLUMN_ALIASES.category));
  const reviewText = toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.reviewText));
  const reviewCount = toInteger(getFieldValue(row, lookup, COLUMN_ALIASES.reviewCount));

  return {
    externalId: toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.productId)),
    productName,
    category,
    brand: toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.brand)),
    price,
    discountPercentage,
    finalPrice: derivedFinalPrice,
    rating: rating !== null ? clamp(rating, 0, 5) : null,
    reviewCount: reviewCount !== null ? Math.max(reviewCount, 0) : 0,
    salesCount: Math.max(toInteger(getFieldValue(row, lookup, COLUMN_ALIASES.salesCount)) || 0, 0),
    reviewText,
    reviewTitle: toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.reviewTitle)),
    reviewDate: normalizeDate(getFieldValue(row, lookup, COLUMN_ALIASES.reviewDate)),
    reviewerName: toNullableString(getFieldValue(row, lookup, COLUMN_ALIASES.reviewerName)),
    helpfulVotes: Math.max(toInteger(getFieldValue(row, lookup, COLUMN_ALIASES.helpfulVotes)) || 0, 0),
    rawData: row,
  };
}

function createAggregateKey(mappedRow) {
  return mappedRow.externalId || `${mappedRow.productName || "unknown"}::${mappedRow.category || "Uncategorized"}`.toLowerCase();
}

function buildProductAggregate(mappedRows, fileName) {
  const products = new Map();
  let skippedRows = 0;

  mappedRows.forEach((row) => {
    if (!row.productName) {
      skippedRows += 1;
      return;
    }

    const key = createAggregateKey(row);
    const existing = products.get(key) || {
      externalId: row.externalId,
      productName: row.productName,
      category: row.category,
      brand: row.brand,
      price: row.price,
      discountPercentage: row.discountPercentage,
      finalPrice: row.finalPrice,
      salesCount: row.salesCount,
      ratings: [],
      reviewCount: row.reviewCount,
      sourceFileName: fileName,
      reviewExcerpt: row.reviewText,
      reviews: [],
      rawDataSamples: [],
    };

    existing.externalId = existing.externalId || row.externalId;
    existing.productName = row.productName || existing.productName;
    existing.category = row.category || existing.category;
    existing.brand = row.brand || existing.brand;
    existing.price = row.price ?? existing.price;
    existing.discountPercentage = row.discountPercentage ?? existing.discountPercentage;
    existing.finalPrice = row.finalPrice ?? existing.finalPrice;
    existing.salesCount = Math.max(existing.salesCount || 0, row.salesCount || 0);
    existing.reviewCount = Math.max(existing.reviewCount || 0, row.reviewCount || 0);
    existing.reviewExcerpt = existing.reviewExcerpt || row.reviewText;
    existing.rawDataSamples.push(row.rawData);

    if (row.rating !== null && row.rating !== undefined) {
      existing.ratings.push(row.rating);
    }

    if (row.reviewText) {
      existing.reviews.push({
        reviewTitle: row.reviewTitle,
        reviewText: row.reviewText,
        rating: row.rating,
        reviewDate: row.reviewDate,
        reviewerName: row.reviewerName,
        helpfulVotes: row.helpfulVotes,
        rawData: row.rawData,
      });
    }

    products.set(key, existing);
  });

  const aggregatedProducts = Array.from(products.values()).map((product) => {
    const reviewCount = Math.max(product.reviewCount || 0, product.reviews.length);
    const rating =
      product.ratings.length > 0
        ? product.ratings.reduce((sum, value) => sum + value, 0) / product.ratings.length
        : null;
    const reviewStatus = getReviewStatus({
      rating,
      reviewCount,
      reviewText: product.reviewExcerpt,
    });

    return {
      productKey: createAggregateKey(product),
      externalId: product.externalId,
      productName: product.productName,
      category: product.category || "Uncategorized",
      brand: product.brand,
      price: product.price,
      discountPercentage: product.discountPercentage,
      finalPrice: product.finalPrice,
      rating,
      reviewCount,
      salesCount: product.salesCount || 0,
      reviewStatus,
      reviewExcerpt: product.reviewExcerpt,
      sourceFileName: product.sourceFileName,
      rawData: product.rawDataSamples[0] || {},
      reviews: product.reviews.map((review) => ({
        ...review,
        reviewStatus: getReviewStatus({
          rating: review.rating,
          reviewCount: 1,
          reviewText: review.reviewText,
        }),
      })),
    };
  });

  return {
    products: aggregatedProducts,
    skippedRows,
  };
}

module.exports = {
  buildProductAggregate,
  mapRow,
  parseWorkbook,
};
