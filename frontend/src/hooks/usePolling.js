import { useEffect, useRef, useState } from "react";

export default function usePolling(fetcher, intervalMs, initialData) {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const run = async () => {
      try {
        const result = await fetcher();
        if (isMounted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err);
        }
      }
    };

    run();
    timerRef.current = setInterval(run, intervalMs);

    return () => {
      isMounted = false;
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [fetcher, intervalMs]);

  return { data, error };
}
