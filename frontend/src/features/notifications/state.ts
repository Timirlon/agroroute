import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
export const notices = createSlice({
  name: "notices",
  initialState: { text: "", error: false },
  reducers: {
    notify: (_, a: PayloadAction<string>) => ({
      text: a.payload,
      error: false,
    }),
    clear: (s) => {
      s.text = "";
    },
  },
  extraReducers: (b) => {
    b.addMatcher(
      (a) => a.type.endsWith("executeMutation/rejected"),
      (s, a: PayloadAction<{ data?: { message?: string } }>) => {
        s.error = true;
        s.text =
          a.payload?.data?.message ||
          "Request failed. Check the server and retry.";
      },
    );
  },
});
export const { notify, clear } = notices.actions;
