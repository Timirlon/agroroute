import { api } from "../../shared/api";
export type Stats = {
  fields: number;
  hectares: number;
  meters: number;
  nodes: number;
  edges: number;
  routes: number;
  averageMeters: number;
  averageMinutes: number;
  distribution: Record<string, number>;
};
export const { useStatsQuery } = api.injectEndpoints({
  endpoints: (b) => ({
    stats: b.query<Stats, void>({
      query: () => "/dashboard/statistics",
      providesTags: ["Stats"],
    }),
  }),
});
