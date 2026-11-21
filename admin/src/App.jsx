import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { adminRouter } from './routes';
import { useAdminAuthStore } from './store/useAdminAuthStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 3,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  const { checkSession } = useAdminAuthStore();

  useEffect(() => {
    checkSession();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={adminRouter} />
    </QueryClientProvider>
  );
}

