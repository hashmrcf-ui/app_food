import React, { createContext, useContext, useState } from "react";
import { AuthScreen, roleAccent } from "@superapp/ui";
import { staffLogin, type AuthUser } from "@superapp/api";

const Ctx = createContext<{ user: AuthUser | null; logout: () => void }>({
  user: null,
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  if (!user) {
    return (
      <AuthScreen
        title="سوبر آب — السائق"
        accent={roleAccent.driver}
        defaultEmail="admin@superapp.local"
        defaultPassword="supersecret"
        onLogin={async (e, p) => setUser(await staffLogin("driver", e, p))}
      />
    );
  }

  return (
    <Ctx.Provider value={{ user, logout: () => setUser(null) }}>{children}</Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
