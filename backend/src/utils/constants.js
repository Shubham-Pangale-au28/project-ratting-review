const COLUMN_ALIASES = {
  productId: ["product_id", "product id", "id", "sku", "product code", "item id"],
  productName: ["product_name", "product name", "name", "title", "product", "item"],
  category: ["category", "product_category", "product category", "segment", "department"],
  brand: ["brand", "manufacturer", "label"],
  price: ["price", "mrp", "list_price", "list price", "original_price", "original price", "actual_price", "actual price"],
  discountPercentage: ["discount", "discount_percentage", "discount percentage", "discount_percent", "discount %", "discount rate"],
  finalPrice: ["final_price", "final price", "sale_price", "sale price", "selling_price", "discounted_price", "net_price"],
  rating: ["rating", "average_rating", "average rating", "avg_rating", "avg rating", "product_rating"],
  reviewCount: ["review_count", "review count", "reviews", "total_reviews", "total reviews", "rating_count", "rating count"],
  salesCount: ["sales_count", "sales count", "units_sold", "quantity_sold", "orders", "sales", "qty sold"],
  reviewText: ["review", "review_text", "review text", "review content", "comment", "feedback", "comments"],
  reviewTitle: ["review_title", "review title", "headline"],
  reviewDate: ["review_date", "review date", "date", "created_at", "created at"],
  reviewerName: ["reviewer_name", "reviewer name", "customer_name", "customer name", "user_name", "user name"],
  helpfulVotes: ["helpful_votes", "helpful votes", "likes", "upvotes", "thumbs_up"]
};

const REVIEW_FILTER_OPTIONS = [
  { value: "all", label: "All Reviews" },
  { value: "positive", label: "Positive" },
  { value: "neutral", label: "Neutral" },
  { value: "negative", label: "Negative" },
  { value: "withReviews", label: "With Reviews" },
  { value: "withoutReviews", label: "Without Reviews" },
];

module.exports = {
  COLUMN_ALIASES,
  REVIEW_FILTER_OPTIONS,
};
