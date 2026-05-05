function buildProductFilterClause(filters, startIndex = 1) {
  const clauses = [];
  const values = [];
  let index = startIndex;

  if (filters.search) {
    clauses.push(`product_name ILIKE $${index}`);
    values.push(`%${filters.search}%`);
    index += 1;
  }

  if (filters.category && filters.category !== "all") {
    clauses.push(`category = $${index}`);
    values.push(filters.category);
    index += 1;
  }

  if (filters.reviewStatus && filters.reviewStatus !== "all") {
    if (filters.reviewStatus === "withReviews") {
      clauses.push(`review_count > 0`);
    } else if (filters.reviewStatus === "withoutReviews") {
      clauses.push(`review_count = 0`);
    } else {
      clauses.push(`review_status = $${index}`);
      values.push(filters.reviewStatus);
      index += 1;
    }
  }

  const whereClause = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  return {
    whereClause,
    values,
    nextIndex: index,
  };
}

function buildHistogramBuckets(bucketSize = 10) {
  const buckets = [];

  for (let start = 0; start < 100; start += bucketSize) {
    buckets.push({
      min: start,
      max: start + bucketSize,
      label: `${start}-${start + bucketSize}%`,
    });
  }

  return buckets;
}

module.exports = {
  buildHistogramBuckets,
  buildProductFilterClause,
};
