# Product Ratings and Review Analytics Dashboard

Full-stack machine test solution with separate backend and frontend applications.

## Project Structure

- `backend/` - Node.js, Express, PostgreSQL REST API
- `frontend/` - React, MUI, Redux Toolkit, Recharts dashboard
- `sample-data/` - Optional sample CSV to test the import flow

## Features

- CSV and XLSX import for product, sales, and review-oriented datasets
- PostgreSQL persistence with automatic schema initialization
- Search, pagination, and server-side filters
- Dashboard charts for:
  - Products per Category
  - Top Reviewed Products
  - Discount Distribution
  - Category-wise Average Rating
- Review filter states:
  - `positive`
  - `neutral`
  - `negative`
  - `withReviews`
  - `withoutReviews`

## Backend Setup

1. Create a PostgreSQL database, for example `ratings_dashboard`.
2. Copy `backend/.env.example` to `backend/.env`.
3. Update `DATABASE_URL` if needed.
4. Run:

```bash
cd backend
npm install
npm run dev
```

Backend default URL: `http://localhost:5000`

## Frontend Setup

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Run:

```bash
cd frontend
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

## Supported Import Columns

The importer accepts flexible header names. These are the main fields it looks for:

- Product name: `product_name`, `product name`, `name`, `title`
- Category: `category`, `product_category`
- Price: `price`, `mrp`, `list_price`
- Discount: `discount`, `discount_percentage`
- Final price: `final_price`, `sale_price`
- Rating: `rating`, `average_rating`
- Review count: `review_count`, `reviews`, `total_reviews`
- Sales count: `sales_count`, `units_sold`, `orders`
- Review text: `review`, `review_text`, `feedback`

## API Summary

- `POST /api/import` - upload CSV/XLSX file using form field `file`
- `GET /api/products` - paginated table data
- `GET /api/products/filters` - filter options
- `GET /api/products/analytics/overview`
- `GET /api/products/analytics/products-per-category`
- `GET /api/products/analytics/top-reviewed-products`
- `GET /api/products/analytics/discount-distribution`
- `GET /api/products/analytics/category-average-rating`

## Notes

- The backend auto-creates tables on startup from `backend/sql/schema.sql`.
- Import mode supports `replace` and `append`.
- If the source file contains row-level review text, those reviews are stored in the `reviews` table.
- Older `.xls` files are not supported in this implementation; use `.csv` or `.xlsx`.
