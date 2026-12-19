import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
export const layers = {
  Fields: true,
  Roads: true,
  Nodes: true,
  Routes: true,
  OpenStreetMap: true,
};
export const preferences = createSlice({
  name: "map",
  initialState: layers,
  reducers: {
    showFields: (s) => {
      s.Fields = true;
    },
    showRoutes: (s) => {
      s.Routes = true;
    },
    toggle: (s, a: PayloadAction<keyof typeof layers>) => {
      s[a.payload] = !s[a.payload];
    },
  },
});
