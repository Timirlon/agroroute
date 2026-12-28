import { search, detail } from "./reads";
import { configureStore } from "@reduxjs/toolkit";
import { api } from "../shared/api";
import { selection } from "../features/fields/selection";
import { preferences } from "../features/gis-map/preferences";
import { notices } from "../features/notifications/state";
export const store = configureStore({
  reducer: {
    api: api.reducer,
    search: search.reducer,
    detail: detail.reducer,
    selection: selection.reducer,
    map: preferences.reducer,
    notices: notices.reducer,
  },
  middleware: (g) => g().concat(api.middleware),
});
export type Root = ReturnType<typeof store.getState>;
