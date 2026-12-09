import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Minimal stale-while-revalidate query hook (no extra dependency).
 * Results are cached per key for the session so switching views is instant.
 */
const cache = new Map<string, unknown>();

export interface QueryState<T> {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
  refetch: () => void;
}

export function useApiQuery<T>(key: string | null, fetcher: () => Promise<T>): QueryState<T> {
  const [data, setData] = useState<T | undefined>(() => (key ? (cache.get(key) as T | undefined) : undefined));
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState<boolean>(!!key && !cache.has(key));
  const [nonce, setNonce] = useState(0);
  const fetcherRef = useRef(fetcher);
  useEffect(() => { fetcherRef.current = fetcher; });

  useEffect(() => {
    if (!key) { setData(undefined); setLoading(false); return; }
    let alive = true;
    setData(cache.get(key) as T | undefined);
    setLoading(!cache.has(key));
    setError(null);
    fetcherRef.current()
      .then((d) => { if (!alive) return; cache.set(key, d); setData(d); })
      .catch((e: unknown) => { if (alive) setError(e instanceof Error ? e : new Error(String(e))); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [key, nonce]);

  const refetch = useCallback(() => { if (key) cache.delete(key); setNonce((n) => n + 1); }, [key]);
  return { data, error, loading, refetch };
}
