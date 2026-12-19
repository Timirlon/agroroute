import { api } from "../../shared/api";
import type { Criterion, Route, Entry } from "../../shared/types";
export type Trip = {
  highwayId?: number;
  originFieldId?: number;
  destinationFieldId: number;
  criterion: Criterion | "BOTH";
};
export const { useHistoryQuery, useCalculateMutation } = api.injectEndpoints({
  endpoints: (b) => ({
    history: b.query<Entry[], void>({
      query: () => "/routes/history",
      providesTags: ["History"],
    }),
    calculate: b.mutation<Route[], Trip>({
      query: ({ criterion, ...body }) => ({
        method: "POST",
        url: criterion === "BOTH" ? "/routes/compare" : "/routes/optimize",
        body: criterion === "BOTH" ? body : { ...body, criterion },
      }),
      transformResponse: (value: Route | Route[]) =>
        Array.isArray(value) ? value : [value],
      invalidatesTags: ["History", "Stats"],
    }),
  }),
});
