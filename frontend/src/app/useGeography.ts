import { useFieldsQuery } from "../features/fields/api";
import { useNetworkQuery } from "../features/road-network/api";
export function useGeography() {
  const fields = useFieldsQuery(),
    network = useNetworkQuery();
  return {
    fields: fields.data,
    network: network.data,
    queries: [fields, network],
  };
}
