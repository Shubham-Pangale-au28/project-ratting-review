function getReviewStatus({ rating, reviewCount, reviewText }) {
  const hasReviews = Number(reviewCount || 0) > 0 || Boolean(String(reviewText || "").trim());

  if (!hasReviews) {
    return "unreviewed";
  }

  if (rating === null || rating === undefined) {
    return "neutral";
  }

  if (rating >= 4) {
    return "positive";
  }

  if (rating >= 2.5) {
    return "neutral";
  }

  return "negative";
}

module.exports = {
  getReviewStatus,
};
