import {
  Alert,
  Grid2,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function ChartPanel({ title, data, color, dataKey = "value", isLoading, error }) {
  return (
    <Paper sx={{ p: 3, height: 360 }}>
      <Stack spacing={2} sx={{ height: "100%" }}>
        <Typography variant="h6">{title}</Typography>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {isLoading ? (
          <Skeleton variant="rounded" height={250} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 16, left: -12, bottom: 32 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dbe9e6" />
              <XAxis
                dataKey="label"
                angle={data.length > 5 ? -18 : 0}
                textAnchor={data.length > 5 ? "end" : "middle"}
                interval={0}
                height={60}
                tick={{ fill: "#52676a", fontSize: 12 }}
              />
              <YAxis tick={{ fill: "#52676a", fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey={dataKey} fill={color} radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Stack>
    </Paper>
  );
}

function AnalyticsCharts({
  productsPerCategory,
  topReviewedProducts,
  discountDistribution,
  categoryAverageRating,
  isLoading,
  errors,
}) {
  return (
    <Grid2 container spacing={3}>
      <Grid2 size={{ xs: 12, lg: 6 }}>
        <ChartPanel
          title="Products per Category"
          data={productsPerCategory}
          color="#0c7c6b"
          isLoading={isLoading}
          error={errors.productsPerCategory}
        />
      </Grid2>
      <Grid2 size={{ xs: 12, lg: 6 }}>
        <ChartPanel
          title="Top Reviewed Products"
          data={topReviewedProducts}
          color="#f08a24"
          isLoading={isLoading}
          error={errors.topReviewedProducts}
        />
      </Grid2>
      <Grid2 size={{ xs: 12, lg: 6 }}>
        <ChartPanel
          title="Discount Distribution"
          data={discountDistribution}
          color="#2f855a"
          isLoading={isLoading}
          error={errors.discountDistribution}
        />
      </Grid2>
      <Grid2 size={{ xs: 12, lg: 6 }}>
        <ChartPanel
          title="Category-wise Average Rating"
          data={categoryAverageRating}
          color="#1570ef"
          isLoading={isLoading}
          error={errors.categoryAverageRating}
        />
      </Grid2>
    </Grid2>
  );
}

export default AnalyticsCharts;
