import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: "/api", timeout: 15000 }),
  tagTypes: ["Fields", "History", "Stats"],
  endpoints: () => ({}),
});
