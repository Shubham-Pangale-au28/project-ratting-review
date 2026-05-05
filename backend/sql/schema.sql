CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  product_key TEXT NOT NULL UNIQUE,
  external_id TEXT,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Uncategorized',
  brand TEXT,
  price NUMERIC(12, 2),
  discount_percentage NUMERIC(5, 2),
  final_price NUMERIC(12, 2),
  rating NUMERIC(4, 2),
  review_count INTEGER NOT NULL DEFAULT 0,
  sales_count INTEGER NOT NULL DEFAULT 0,
  review_status TEXT NOT NULL DEFAULT 'unreviewed',
  review_excerpt TEXT,
  source_file_name TEXT,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products (product_name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_review_status ON products (review_status);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  review_title TEXT,
  review_text TEXT NOT NULL,
  rating NUMERIC(4, 2),
  review_status TEXT NOT NULL DEFAULT 'unreviewed',
  review_date DATE,
  reviewer_name TEXT,
  helpful_votes INTEGER NOT NULL DEFAULT 0,
  raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews (product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews (review_status);
