import {
  Alert,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { setLimit, setPage } from "../features/dashboardSlice";

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function getChipColor(reviewStatus) {
  switch (reviewStatus) {
    case "positive":
      return "success";
    case "neutral":
      return "warning";
    case "negative":
      return "error";
    default:
      return "default";
  }
}

function ProductsTable({ response, isLoading, error }) {
  const dispatch = useDispatch();
  const { page, limit } = useSelector((state) => state.dashboard);

  const rows = response?.data || [];
  const meta = response?.meta || {
    total: 0,
  };

  return (
    <Paper sx={{ overflow: "hidden" }}>
      <Stack spacing={2} sx={{ p: 3, pb: 1 }}>
        <Typography variant="h6">Product Performance Table</Typography>
        <Typography variant="body2" color="text.secondary">
          Searchable, paginated product inventory with rating and review context.
        </Typography>
        {error ? <Alert severity="error">{error}</Alert> : null}
      </Stack>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Brand</TableCell>
              <TableCell align="right">Rating</TableCell>
              <TableCell align="right">Reviews</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Discount</TableCell>
              <TableCell align="right">Final Price</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!isLoading && rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9}>
                  <Typography py={4} textAlign="center" color="text.secondary">
                    Import a dataset to see analytics here.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}

            {rows.map((row) => (
              <TableRow hover key={row.id}>
                <TableCell>
                  <Stack spacing={0.5}>
                    <Typography fontWeight={700}>{row.productName}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap maxWidth={280}>
                      {row.reviewExcerpt || "No review excerpt available"}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>{row.category}</TableCell>
                <TableCell>{row.brand || "-"}</TableCell>
                <TableCell align="right">{row.rating ? Number(row.rating).toFixed(1) : "-"}</TableCell>
                <TableCell align="right">{row.reviewCount}</TableCell>
                <TableCell align="right">{formatCurrency(row.price)}</TableCell>
                <TableCell align="right">
                  {row.discountPercentage !== null && row.discountPercentage !== undefined
                    ? `${Number(row.discountPercentage).toFixed(1)}%`
                    : "-"}
                </TableCell>
                <TableCell align="right">{formatCurrency(row.finalPrice)}</TableCell>
                <TableCell>
                  <Chip
                    label={row.reviewStatus}
                    color={getChipColor(row.reviewStatus)}
                    size="small"
                    sx={{ textTransform: "capitalize" }}
                  />
                </TableCell>
              </TableRow>
            ))}

            {isLoading && rows.length === 0
              ? Array.from({ length: limit }).map((_, index) => (
                  <TableRow key={`loading-${index}`}>
                    <TableCell colSpan={9}>
                      <Typography color="text.secondary">Loading products...</Typography>
                    </TableCell>
                  </TableRow>
                ))
              : null}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={meta.total}
        page={Math.max(page - 1, 0)}
        rowsPerPage={limit}
        onPageChange={(_, nextPage) => dispatch(setPage(nextPage + 1))}
        onRowsPerPageChange={(event) => dispatch(setLimit(Number(event.target.value)))}
        rowsPerPageOptions={[5, 10, 20, 50]}
      />
    </Paper>
  );
}

export default ProductsTable;
