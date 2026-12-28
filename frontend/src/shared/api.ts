import { request } from "./http";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    fetchFn: request,
    timeout: 15000,
  }),
  tagTypes: ["Fields", "History", "Stats"],
  endpoints: () => ({}),
});
