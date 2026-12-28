import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Alert, Button, LinearProgress } from "@mui/material";
import type { Root, store } from "../../app/store";
import { detail } from "../../app/reads";
import { km, time, labels } from "../../shared/types";

export default function Detail() {
  const { id = "" } = useParams(),
    dispatch = useDispatch<typeof store.dispatch>();
  const state = useSelector((s: Root) => s.detail);
  const [attempt, retry] = useState(0);
  const valid = /^[1-9]\d*$/.test(id);
  useEffect(() => {
    if (!valid) return;
    const task = dispatch(detail.load(id));
    return () => {
      task.abort();
      dispatch(detail.reset());
    };
  }, [id, dispatch, attempt, valid]);
  if (!valid) return <Alert severity="warning">Invalid route ID</Alert>;
  if (state.key !== id || state.status === "pending") return <LinearProgress />;
  if (!state.data)
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => retry(attempt + 1)}>Retry</Button>}
      >
        {state.message}
      </Alert>
    );
  const { route, created, synthetic } = state.data;
  return (
    <section className="card">
      <h2>
        {route.origin} to {route.destination}
      </h2>
      <p>
        {labels[route.criterion]} | {km(route.meters)} | {time(route.minutes)}
      </p>
      <p>
        {new Date(created).toLocaleString()} |{" "}
        {synthetic ? "Synthetic" : "User saved"}
      </p>
      {route.nodes.length ? (
        <ol>
          {route.nodes.map((n) => (
            <li key={n.id}>{n.name}</li>
          ))}
        </ol>
      ) : (
        <p>No recorded stops.</p>
      )}
    </section>
  );
}
