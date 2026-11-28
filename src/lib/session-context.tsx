import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { recordAttempt, type Attempt, type SessionState } from "./session";

const KEY = "teachback.session.v1";
interface Ctx {
  state: SessionState;
  saveAttempt: (topicId: string, n: number, a: Attempt) => void;
  reset: (topicId?: string) => void;
}
const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({});
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);
  const persist = (s: SessionState) => {
    setState(s);
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  };
  return (
    <SessionCtx.Provider
      value={{
        state,
        saveAttempt: (t, n, a) =>
          setState((prev) => {
            const s = recordAttempt(prev, t, n, a);
            try {
              localStorage.setItem(KEY, JSON.stringify(s));
            } catch {
              /* */
            }
            return s;
          }),
        reset: (t) => {
          if (!t) return persist({});
          const { [t]: _omit, ...rest } = state;
          persist(rest);
        },
      }}
    >
      {children}
    </SessionCtx.Provider>
  );
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession outside provider");
  return c;
}
