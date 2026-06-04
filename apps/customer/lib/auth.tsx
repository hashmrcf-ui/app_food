import React, { createContext, useContext, useState } from "react";
import { AuthScreen, colors } from "@superapp/ui";
import { customerLogin, customerRegister, type AuthUser } from "@superapp/api";

interface AuthCtx {
  user: AuthUser | null;
  isGuest: boolean;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({ user: null, isGuest: false, logout: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isGuest, setGuest] = useState(false);

  if (!user && !isGuest) {
    return (
      <AuthScreen
        title="سوبر آب"
        accent={colors.primary}
        allowRegister
        allowGuest
        onLogin={async (e, p) => setUser(await customerLogin(e, p))}
        onRegister={async (e, p, n) => setUser(await customerRegister(e, p, n))}
        onGuest={() => setGuest(true)}
      />
    );
  }

  return (
    <Ctx.Provider
      value={{ user, isGuest, logout: () => { setUser(null); setGuest(false); } }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
