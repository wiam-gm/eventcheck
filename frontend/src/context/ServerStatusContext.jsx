import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { registerColdStartHandler } from '../api/client';

export const ServerStatusContext = createContext({ isWakingUp: false });

export function ServerStatusProvider({ children }) {
  const [isWakingUp, setIsWakingUp] = useState(false);

  const handleColdStart = useCallback((waking) => {
    setIsWakingUp(Boolean(waking));
  }, []);

  useEffect(() => {
    registerColdStartHandler(handleColdStart);
    return () => registerColdStartHandler(null);
  }, [handleColdStart]);

  const value = useMemo(() => ({ isWakingUp }), [isWakingUp]);

  return <ServerStatusContext.Provider value={value}>{children}</ServerStatusContext.Provider>;
}
