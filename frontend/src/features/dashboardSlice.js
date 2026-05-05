import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  search: "",
  category: "all",
  reviewStatus: "all",
  page: 1,
  limit: 10,
  uploadMode: "replace",
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setSearch(state, action) {
      state.search = action.payload;
      state.page = 1;
    },
    setCategory(state, action) {
      state.category = action.payload;
      state.page = 1;
    },
    setReviewStatus(state, action) {
      state.reviewStatus = action.payload;
      state.page = 1;
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    setLimit(state, action) {
      state.limit = action.payload;
      state.page = 1;
    },
    setUploadMode(state, action) {
      state.uploadMode = action.payload;
    },
    resetFilters(state) {
      state.search = "";
      state.category = "all";
      state.reviewStatus = "all";
      state.page = 1;
      state.limit = 10;
    },
  },
});

export const {
  resetFilters,
  setCategory,
  setLimit,
  setPage,
  setReviewStatus,
  setSearch,
  setUploadMode,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
