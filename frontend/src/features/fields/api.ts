import { api } from "../../shared/api";
import type { Field } from "../../shared/types";
export const { useFieldsQuery, useSaveMutation, useRemoveMutation } =
  api.injectEndpoints({
    endpoints: (b) => ({
      fields: b.query<Field[], void>({
        query: () => "/fields",
        providesTags: ["Fields"],
      }),
      save: b.mutation<Field, Omit<Field, "id"> & { id?: number }>({
        query: ({ id, ...body }) => ({
          url: id ? "/fields/" + id : "/fields",
          method: id ? "PUT" : "POST",
          body,
        }),
        invalidatesTags: ["Fields", "Stats"],
      }),
      remove: b.mutation<void, number>({
        query: (id) => ({ url: "/fields/" + id, method: "DELETE" }),
        invalidatesTags: ["Fields", "Stats"],
      }),
    }),
  });
