import React, { useState, useMemo, useEffect } from 'react';
import ServiceFilters from './ServiceFilters';
import ServiceTable from './ServiceTable';
import { useServicesStatus } from '../hooks/useServices';
import { useAppContext } from '../context/AppContext';

const Dashboard = () => {
  const [filters, setFilters] = useState({
    status: '',
    name_like: ''
  });
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch status for ALL services to get accurate counts for cards
  const { data: allServicesStatus, dataUpdatedAt } = useServicesStatus();
  const { setLastUpdated } = useAppContext();

  useEffect(() => {
    if (dataUpdatedAt) {
      setLastUpdated(dataUpdatedAt);
    }
  }, [dataUpdatedAt, setLastUpdated]);

  const serviceCounts = useMemo(() => {
    if (!allServicesStatus) {
      return { total: 0, online: 0, degraded: 0, offline: 0 };
    }
    const counts = {
      total: allServicesStatus.length,
      online: 0,
      degraded: 0,
      offline: 0,
    };
    allServicesStatus.forEach(service => {
      if (service.status === 'Online') counts.online++;
      else if (service.status === 'Degraded') counts.degraded++;
      else if (service.status === 'Offline') counts.offline++;
    });
    return counts;
  }, [allServicesStatus]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to page 1 on any filter change
  };

  return (
    <div className="space-y-6">
      <ServiceFilters 
        filters={filters}
        onFiltersChange={handleFilterChange}
      />
      <ServiceTable 
        filters={{ ...filters, page, limit }} 
        page={page}
        setPage={setPage}
        serviceCounts={serviceCounts}
      />
    </div>
  );
};

export default Dashboard;
