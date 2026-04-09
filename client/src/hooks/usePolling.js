// src/hooks/usePolling.js
import { useEffect, useRef } from 'react';
export function usePolling(fn, ms = 5000, active = true) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; }, [fn]);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}
