import { useState, useEffect } from 'react';
import { adminDashboardApi } from '../services/api';

export function useAdminMetrics(dateRange = 'last30days') {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    adminDashboardApi
      .getOverview({ range: dateRange })
      .then((data) => {
        if (isMounted) {
          setMetrics(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [dateRange]);

  return { metrics, loading };
}

