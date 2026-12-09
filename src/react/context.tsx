import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { SnowEngine } from "../engine/engine";
import type { SnowState } from "../engine/types";

export interface SnowContextValue {
  engine: SnowEngine | null;
  state: SnowState | null;
  register: (engine: SnowEngine | null) => void;
}

export const SnowContext = createContext<SnowContextValue | null>(null);

/**
 * Lets components anywhere below it control the snow with useSnow().
 * Put one <Snowfall /> inside it.
 */
export function SnowProvider({ children }: { children?: ReactNode }) {
  const [engine, setEngine] = useState<SnowEngine | null>(null);
  const [state, setState] = useState<SnowState | null>(null);

  useEffect(() => {
    if (!engine) {
      setState(null);
      return;
    }
    setState(engine.getState());
    return engine.subscribe(setState);
  }, [engine]);

  const register = useCallback((next: SnowEngine | null) => setEngine(next), []);
  const value = useMemo(() => ({ engine, state, register }), [engine, state, register]);

  return <SnowContext.Provider value={value}>{children}</SnowContext.Provider>;
}
