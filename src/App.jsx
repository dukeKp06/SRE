import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ServiceDetails from './components/ServiceDetails';
import NotFound from './components/NotFound';
import { AppProvider } from './context/AppContext';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        
        if (error?.message?.includes('not found')) return false;
        return failureCount < 2;
      },
      staleTime: 5 * 60 * 1000, 
      gcTime: 10 * 60 * 1000, 
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/services" replace />} />
              <Route path="services" element={<Dashboard />} />
              <Route path="services/:id" element={<ServiceDetails />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Router>
      </AppProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
