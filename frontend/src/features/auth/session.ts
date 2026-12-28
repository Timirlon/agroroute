import { createContext, useContext } from "react";
export type Role = "ADMIN" | "MANAGER" | "USER";
export type Identity = { username: string; role: Role };
export const Session = createContext<Identity | null>(null);
export function useAccess() {
  const user = useContext(Session);
  return {
    user,
    admin: user?.role === "ADMIN",
    write: user?.role === "ADMIN" || user?.role === "MANAGER",
  };
}
