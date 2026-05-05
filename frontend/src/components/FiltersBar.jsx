import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Button,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useDeferredValue, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  resetFilters,
  setCategory,
  setReviewStatus,
  setSearch,
} from "../features/dashboardSlice";

function FiltersBar({ categories = [] }) {
  const dispatch = useDispatch();
  const { category, reviewStatus, search } = useSelector((state) => state.dashboard);
  const [searchInput, setSearchInput] = useState(search);
  const deferredSearch = useDeferredValue(searchInput);

  useEffect(() => {
    dispatch(setSearch(deferredSearch.trim()));
  }, [deferredSearch, dispatch]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <FilterAltRoundedIcon color="primary" />
            <Typography variant="h6">Filters & Search</Typography>
          </Stack>
          <Button
            color="secondary"
            startIcon={<RestartAltRoundedIcon />}
            onClick={() => dispatch(resetFilters())}
          >
            Reset
          </Button>
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            fullWidth
            label="Search Product Name"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            fullWidth
            label="Category"
            value={category}
            onChange={(event) => dispatch(setCategory(event.target.value))}
          >
            <MenuItem value="all">All Categories</MenuItem>
            {categories.map((item) => (
              <MenuItem key={item.category} value={item.category}>
                {item.category} ({item.count})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Review Filter"
            value={reviewStatus}
            onChange={(event) => dispatch(setReviewStatus(event.target.value))}
          >
            <MenuItem value="all">All Reviews</MenuItem>
            <MenuItem value="positive">Positive</MenuItem>
            <MenuItem value="neutral">Neutral</MenuItem>
            <MenuItem value="negative">Negative</MenuItem>
            <MenuItem value="withReviews">With Reviews</MenuItem>
            <MenuItem value="withoutReviews">Without Reviews</MenuItem>
          </TextField>
        </Stack>
      </Stack>
    </Paper>
  );
}

export default FiltersBar;
