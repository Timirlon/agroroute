import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Entry } from "../shared/types";
import { request } from "../shared/http";

type Read<T> = {
  key: string;
  status: "idle" | "pending" | "success" | "error";
  id?: string;
  data?: T;
  message?: string;
};
function read<T>(name: string, url: (key: string) => string) {
  const initialState: Read<T> = { key: "", status: "idle" };
  const load = createAsyncThunk<T, string>(
    name + "/load",
    async (key, { signal }) => {
      const res = await request(new URL("/api/" + url(key), location.origin), {
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (!res.ok)
        throw Error(
          res.status === 404 ? "Route not found" : "Data unavailable",
        );
      return res.json();
    },
    {
      condition: (key, { getState }) => {
        const state = (getState() as Record<string, Read<T>>)[name];
        return state.key !== key || state.status !== "pending";
      },
    },
  );
  const slice = createSlice({
    name,
    initialState,
    reducers: { reset: () => initialState },
    extraReducers: (b) => {
      b.addCase(load.pending, (_, a): Read<T> => ({
        key: a.meta.arg,
        status: "pending",
        id: a.meta.requestId,
      }));
      b.addCase(load.fulfilled, (s, a): Read<T> | undefined => {
        if (s.id === a.meta.requestId)
          return { key: a.meta.arg, status: "success", data: a.payload };
      });
      b.addCase(load.rejected, (s, a) => {
        if (s.id !== a.meta.requestId) return;
        if (a.meta.aborted) return initialState;
        s.status = "error";
        s.message = a.error.message;
      });
    },
  });
  return { load, reset: slice.actions.reset, reducer: slice.reducer };
}
export const search = read<number[]>(
  "search",
  (key) => "fields/search?q=" + encodeURIComponent(key),
);
export const detail = read<Entry>(
  "detail",
  (key) => "routes/history/" + encodeURIComponent(key),
);
