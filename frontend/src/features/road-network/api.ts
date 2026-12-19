import { api } from "../../shared/api";
import type { Network } from "../../shared/types";
export const { useNetworkQuery } = api.injectEndpoints({
  endpoints: (b) => ({
    network: b.query<Network, void>({ query: () => "/roads/network" }),
  }),
});
