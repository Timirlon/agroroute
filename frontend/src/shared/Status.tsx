import { Alert, Button, LinearProgress } from "@mui/material";
type Query = { isError: boolean; isLoading: boolean; refetch: () => unknown };
export function Status({ queries }: { queries: Query[] }) {
  return queries.some((q) => q.isError) ? (
    <Alert
      severity="error"
      action={
        <Button onClick={() => queries.forEach((q) => q.refetch())}>
          Retry
        </Button>
      }
    >
      Data unavailable. Check the local server.
    </Alert>
  ) : (
    <LinearProgress />
  );
}
export const pending = (...queries: Query[]) =>
  queries.some((q) => q.isError || q.isLoading);
