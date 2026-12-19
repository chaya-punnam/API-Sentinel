import { useEffect, useState } from "react";

export default function useApiData(fetcher, refreshInterval = 0) {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {

    let active = true;

    let inProgress = true;

    function handleSuccess(response) {

      if (!active) return;

      setData(response);

      setError("");

      setLastUpdated(new Date());

      setLoading(false);

    }

    function handleError(err) {

      if (!active) return;

      console.error(err);

      setError(
        "Unable to load data. Check backend services."
      );

      setLoading(false);

    }

    fetcher()

      .then(handleSuccess)

      .catch(handleError)

      .finally(() => {
        inProgress = false;
      });

    const timer = refreshInterval > 0

      ? setInterval(() => {

          if (inProgress) return;

          inProgress = true;

          fetcher()

            .then(handleSuccess)

            .catch(handleError)

            .finally(() => {
              inProgress = false;
            });

        }, refreshInterval)

      : null;

    return () => {

      active = false;

      if (timer !== null) {
        clearInterval(timer);
      }

    };

  }, [fetcher, refreshInterval, reloadKey]);

  function refresh() {

    setLoading(true);

    setReloadKey((previous) => previous + 1);

  }

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  };

}