import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const analyticsApi = createApi({
  reducerPath: "analyticsApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
  }),
  tagTypes: ["Products", "Analytics", "Filters"],
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: (params) => ({
        url: "/products",
        params,
      }),
      providesTags: ["Products"],
    }),
    getFilters: builder.query({
      query: () => "/products/filters",
      providesTags: ["Filters"],
    }),
    getOverview: builder.query({
      query: (params) => ({
        url: "/products/analytics/overview",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getProductsPerCategory: builder.query({
      query: (params) => ({
        url: "/products/analytics/products-per-category",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getTopReviewedProducts: builder.query({
      query: (params) => ({
        url: "/products/analytics/top-reviewed-products",
        params: {
          ...params,
          limit: 8,
        },
      }),
      providesTags: ["Analytics"],
    }),
    getDiscountDistribution: builder.query({
      query: (params) => ({
        url: "/products/analytics/discount-distribution",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getCategoryAverageRating: builder.query({
      query: (params) => ({
        url: "/products/analytics/category-average-rating",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    uploadDataset: builder.mutation({
      query: ({ file, mode }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("mode", mode);

        return {
          url: "/import",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Products", "Analytics", "Filters"],
    }),
  }),
});

export const {
  useGetCategoryAverageRatingQuery,
  useGetDiscountDistributionQuery,
  useGetFiltersQuery,
  useGetOverviewQuery,
  useGetProductsPerCategoryQuery,
  useGetProductsQuery,
  useGetTopReviewedProductsQuery,
  useUploadDatasetMutation,
} = analyticsApi;
