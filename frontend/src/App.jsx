import {
  Alert,
  Box,
  Container,
  Grid2,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useSelector } from "react-redux";
import AnalyticsCharts from "./components/AnalyticsCharts";
import FiltersBar from "./components/FiltersBar";
import ProductsTable from "./components/ProductsTable";
import StatCard from "./components/StatCard";
import UploadCard from "./components/UploadCard";
import {
  useGetCategoryAverageRatingQuery,
  useGetDiscountDistributionQuery,
  useGetFiltersQuery,
  useGetOverviewQuery,
  useGetProductsPerCategoryQuery,
  useGetProductsQuery,
  useGetTopReviewedProductsQuery,
} from "./services/api";

function App() {
  const dashboard = useSelector((state) => state.dashboard);

  const queryParams = {
    page: dashboard.page,
    limit: dashboard.limit,
    search: dashboard.search || undefined,
    category: dashboard.category !== "all" ? dashboard.category : undefined,
    reviewStatus: dashboard.reviewStatus !== "all" ? dashboard.reviewStatus : undefined,
  };

  const {
    data: filtersData,
    isLoading: isFiltersLoading,
    error: filtersError,
  } = useGetFiltersQuery();
  const {
    data: overview,
    isLoading: isOverviewLoading,
    error: overviewError,
  } = useGetOverviewQuery(queryParams);
  const {
    data: productsResponse,
    isLoading: isProductsLoading,
    error: productsError,
  } = useGetProductsQuery(queryParams);
  const { data: productsPerCategory = [], isLoading: loadingByCategory, error: productsPerCategoryError } =
    useGetProductsPerCategoryQuery(queryParams);
  const { data: topReviewedProducts = [], isLoading: loadingTopReviewed, error: topReviewedProductsError } =
    useGetTopReviewedProductsQuery(queryParams);
  const { data: discountDistribution = [], isLoading: loadingDiscounts, error: discountDistributionError } =
    useGetDiscountDistributionQuery(queryParams);
  const { data: categoryAverageRating = [], isLoading: loadingRatings, error: categoryAverageRatingError } =
    useGetCategoryAverageRatingQuery(queryParams);

  const statCards = [
    {
      label: "Total Products",
      value: overview?.totalProducts ?? 0,
      helper: "Products currently in the imported dataset",
    },
    {
      label: "Products With Reviews",
      value: overview?.productsWithReviews ?? 0,
      helper: "Products that have at least one review signal",
    },
    {
      label: "Average Rating",
      value: overview ? Number(overview.averageRating).toFixed(2) : "0.00",
      helper: "Weighted by the imported product records",
    },
    {
      label: "Average Discount",
      value: overview ? `${Number(overview.averageDiscount).toFixed(2)}%` : "0.00%",
      helper: "Average discount across filtered products",
    },
  ];

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="xl">
        <Stack spacing={3.5}>
          <Stack spacing={1.5}>
            <Typography variant="overline" color="primary.main" fontWeight={800}>
              Machine Test Dashboard
            </Typography>
            <Typography variant="h3" sx={{ maxWidth: 760 }}>
              Product Ratings and Review Analytics Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760 }}>
              Explore category performance, review density, discount spread, and product-level
              quality signals from a single upload-driven workspace.
            </Typography>
          </Stack>

          {filtersError || overviewError ? (
            <Alert severity="error">
              {filtersError?.data?.message ||
                overviewError?.data?.message ||
                "The dashboard could not connect to the API."}
            </Alert>
          ) : null}

          <Grid2 container spacing={3}>
            <Grid2 size={{ xs: 12, lg: 4 }}>
              <UploadCard />
            </Grid2>
            <Grid2 size={{ xs: 12, lg: 8 }}>
              <FiltersBar categories={filtersData?.categories || []} />
            </Grid2>
          </Grid2>

          <Grid2 container spacing={3}>
            {statCards.map((item) => (
              <Grid2 key={item.label} size={{ xs: 12, sm: 6, xl: 3 }}>
                {isOverviewLoading ? (
                  <Skeleton variant="rounded" height={152} />
                ) : (
                  <StatCard
                    label={item.label}
                    value={item.value}
                    helper={item.helper}
                  />
                )}
              </Grid2>
            ))}
          </Grid2>

          <AnalyticsCharts
            productsPerCategory={productsPerCategory}
            topReviewedProducts={topReviewedProducts}
            discountDistribution={discountDistribution}
            categoryAverageRating={categoryAverageRating}
            isLoading={
              loadingByCategory || loadingTopReviewed || loadingDiscounts || loadingRatings
            }
            errors={{
              productsPerCategory: productsPerCategoryError?.data?.message,
              topReviewedProducts: topReviewedProductsError?.data?.message,
              discountDistribution: discountDistributionError?.data?.message,
              categoryAverageRating: categoryAverageRatingError?.data?.message,
            }}
          />

          <ProductsTable
            response={productsResponse}
            isLoading={isProductsLoading || isFiltersLoading}
            error={productsError?.data?.message}
          />
        </Stack>
      </Container>
    </Box>
  );
}

export default App;
