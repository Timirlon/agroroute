import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Alert, Button, LinearProgress, TextField } from "@mui/material";
import { post } from "../../shared/http";
import { Session, useAccess, type Role, type Identity } from "./session";

export function Authentication() {
  const [user, set] = useState<Identity | null>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    fetch("/api/auth/me", { signal: AbortSignal.timeout(15000) })
      .then(async (res) => {
        if (res.status === 401) set(null);
        else if (res.ok) set(await res.json());
        else fail(true);
      })
      .catch(() => fail(true));
  }, []);
  if (failed)
    return (
      <Alert severity="error">
        Session unavailable.{" "}
        <Button onClick={() => location.reload()}>Retry</Button>
      </Alert>
    );
  return user === undefined ? (
    <LinearProgress />
  ) : (
    <Session.Provider value={user}>
      <Outlet />
    </Session.Provider>
  );
}
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user } = useAccess(),
    here = useLocation();
  if (!user)
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: here.pathname + here.search }}
      />
    );
  return roles && !roles.includes(user.role) ? (
    <Navigate replace to="/403" />
  ) : (
    <Outlet />
  );
}
export function Logout() {
  const [failed, fail] = useState(false);
  return (
    <>
      <Button
        color="inherit"
        onClick={async () => {
          try {
            if ((await post("auth/logout")).ok) {
              location.replace("/login");
              return;
            }
          } catch {
            /* allow retry */
          }
          fail(true);
        }}
      >
        Sign out
      </Button>
      {failed && "Sign out failed. Retry."}
    </>
  );
}
export function AccountForm({ create = false }: { create?: boolean }) {
  const { user } = useAccess(),
    from = useLocation().state?.from;
  const target =
    typeof from === "string" && /^\/(?![\/\\])/.test(from) ? from : "/";
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  useEffect(() => {
    if (!create) document.title = "Sign in | AgroRoute";
  }, [create]);
  if (!create && user) return <Navigate replace to={target} />;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = create
        ? await post(
            "admin/users",
            new Blob([JSON.stringify(Object.fromEntries(data))], {
              type: "application/json",
            }),
          )
        : await post(
            "auth/login",
            new URLSearchParams({
              username: String(data.get("username")),
              password: String(data.get("password")),
            }),
          );
      if (!res.ok)
        setError(
          res.status === 401
            ? "Invalid username or password"
            : res.status === 409
              ? "Username already exists"
              : "Check your details and retry.",
        );
      else if (create) {
        setSuccess("Created " + data.get("username"));
        form.reset();
      } else location.replace(target);
    } catch {
      setError("Server unavailable. Retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="card account" onSubmit={submit}>
      <h2>{create ? "Create user" : "AgroRoute | Sign in"}</h2>
      <TextField
        required
        label="Username"
        name="username"
        autoComplete="username"
        helperText={
          create
            ? "3-32 lowercase letters, digits, underscores or hyphens"
            : undefined
        }
      />
      <TextField
        required
        type="password"
        name="password"
        label="Password"
        autoComplete={create ? "new-password" : "current-password"}
        helperText={
          create ? "At least 12 characters, up to 72 bytes" : undefined
        }
      />
      {create && (
        <label>
          Role{" "}
          <select name="role">
            <option>USER</option>
            <option>MANAGER</option>
            <option>ADMIN</option>
          </select>
        </label>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}
      <Button type="submit" variant="contained" disabled={busy}>
        {create ? "Create account" : "Sign in"}
      </Button>
    </form>
  );
}
