import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
export const selection = createSlice({
  name: "selection",
  initialState: { id: null as number | null },
  reducers: {
    select: (s, a: PayloadAction<number | null>) => {
      s.id = a.payload;
    },
  },
});
