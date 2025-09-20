import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockApi } from '../api/mockApi';
import { useDocumentVisibility } from './useDocumentVisibility';

export const useServices = (filters = {}) => {
  const queryClient = useQueryClient();


  const servicesQuery = useQuery({
    queryKey: ['services', filters],
    queryFn: () => mockApi.getServices(filters),
    staleTime: 10 * 60 * 1000, 
    refetchOnWindowFocus: true,
    refetchInterval: false, 
  });

  const statusQuery = useServicesStatus();

  const mergedData = useMemo(() => {
    if (!servicesQuery.data || !statusQuery.data) {
      return servicesQuery.data;
    }

    const statusMap = new Map(
      statusQuery.data.map(status => [status.id, status])
    );

    const updatedServices = servicesQuery.data.data.map(service => {
      const statusUpdate = statusMap.get(service.id);
      if (statusUpdate) {
        return {
          ...service,
          status: statusUpdate.status,
          updatedAt: statusUpdate.updatedAt,
          responseTime: statusUpdate.responseTime,
          uptime: statusUpdate.uptime,
        };
      }
      return service;
    });

    return {
      ...servicesQuery.data,
      data: updatedServices,
    };
  }, [servicesQuery.data, statusQuery.data]);

  return {
    ...servicesQuery,
    data: mergedData,
    isLoading: servicesQuery.isLoading,
    error: servicesQuery.error || statusQuery.error,
  };
};

export const useService = (id) => {
  const queryClient = useQueryClient();

  
  const servicesQuery = useQuery({
    queryKey: ['service', id],
    queryFn: () => {
      console.log(`Fetching individual service ${id} at ${new Date().toLocaleTimeString()}`);
      return mockApi.getService(id);
    },
    staleTime: 10 * 60 * 1000, 
    enabled: !!id,
    refetchOnWindowFocus: true,
    refetchInterval: false, 
  });
  
  const statusQuery = useServicesStatus();

  const mergedService = useMemo(() => {
    console.log(`Merging service ${id} data:`, {
      hasServiceData: !!servicesQuery.data,
      hasStatusData: !!statusQuery.data,
      statusDataLength: statusQuery.data?.length,
      serviceStatus: servicesQuery.data?.status,
    });

    if (!servicesQuery.data || !statusQuery.data) {
      return servicesQuery.data;
    }

    const statusUpdate = statusQuery.data.find(status => status.id === parseInt(id));


    if (statusUpdate) {
      const merged = {
        ...servicesQuery.data,
        status: statusUpdate.status,
        updatedAt: statusUpdate.updatedAt,
        responseTime: statusUpdate.responseTime,
        uptime: statusUpdate.uptime,
      };

      return merged;
    }


    return servicesQuery.data;
  }, [servicesQuery.data, statusQuery.data, id]);

  return {
    ...servicesQuery,
    data: mergedService,
    isLoading: servicesQuery.isLoading,
    error: servicesQuery.error || statusQuery.error,
  };
};

export const useServicesStatus = () => {
  const isVisible = useDocumentVisibility();

  return useQuery({
    queryKey: ['services-status'],
    queryFn: () => mockApi.getServicesStatus(),
    staleTime: 0,
    refetchInterval: isVisible ? 15 * 1000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
};

export const useServiceEvents = (serviceId, page = 1) => {
  return useQuery({
    queryKey: ['service-events', serviceId, page],
    queryFn: () => mockApi.getServiceEvents(serviceId, { page, limit: 20 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!serviceId,
  });
};

export const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createService'],
    mutationFn: mockApi.createService,
    onMutate: async (newService) => {
    
      await queryClient.cancelQueries({ queryKey: ['services'] });
      await queryClient.cancelQueries({ queryKey: ['services-status'] });


      const previousServices = queryClient.getQueriesData({ queryKey: ['services'] });
      const previousServicesStatus = queryClient.getQueryData(['services-status']);

      const optimisticService = {
        id: Date.now(), 
        ...newService,
        status: 'Online',
        createdAt: new Date(),
        updatedAt: new Date(),
        responseTime: 100,
        uptime: 100.0
      };

     
      queryClient.setQueriesData({ queryKey: ['services'] }, (old) => {
        if (!old) return old;

        return {
          ...old,
          data: [optimisticService, ...old.data],
          total: old.total + 1,
        };
      });

      
      queryClient.setQueryData(['services-status'], (old) => {
        if (!old) return old;

        const statusEntry = {
          id: optimisticService.id,
          status: optimisticService.status,
          updatedAt: optimisticService.updatedAt,
          responseTime: optimisticService.responseTime,
          uptime: optimisticService.uptime
        };

        return [statusEntry, ...old];
      });

      return { previousServices, previousServicesStatus };
    },
    onError: (err, newService, context) => {
      
      queryClient.setQueriesData({ queryKey: ['services'] }, context.previousServices);
      queryClient.setQueryData(['services-status'], context.previousServicesStatus);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['services-status'] });
    },
  });
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateService'],
    mutationFn: ({ id, ...data }) => mockApi.updateService(id, data),
    onMutate: async ({ id, ...newData }) => {
      await queryClient.cancelQueries({ queryKey: ['services'] });
      await queryClient.cancelQueries({ queryKey: ['service', id] });

      const previousServices = queryClient.getQueriesData({ queryKey: ['services'] });
      const previousService = queryClient.getQueryData(['service', id]);

    
      queryClient.setQueriesData({ queryKey: ['services'] }, (old) => {
        if (!old) return old;

        return {
          ...old,
          data: old.data.map(service =>
            service.id === parseInt(id)
              ? { ...service, ...newData, updatedAt: new Date() }
              : service
          ),
        };
      });

   
      queryClient.setQueryData(['service', id], (old) => {
        if (!old) return old;
        return { ...old, ...newData, updatedAt: new Date() };
      });

      return { previousServices, previousService };
    },
    onError: (err, { id }, context) => {
      queryClient.setQueriesData({ queryKey: ['services'] }, context.previousServices);
      queryClient.setQueryData(['service', id], context.previousService);
    },
    onSettled: (data, error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['service', id] });
    },
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteService'],
    mutationFn: mockApi.deleteService,

    onMutate: async (serviceId) => {
      console.log("onMutate: Trying to delete", serviceId);

      await queryClient.cancelQueries({ queryKey: ['services'] });
      await queryClient.cancelQueries({ queryKey: ['services-status'] });

      const previousServicesData = queryClient.getQueriesData({ queryKey: ['services'] });
      const previousStatusData = queryClient.getQueryData(['services-status']);

      console.log(" Previous cache entries:", previousServicesData.length);

      queryClient.setQueriesData({ queryKey: ['services'] }, (old) => {
        if (!old) return old;

        return {
          ...old,
          data: old.data.filter(s => s.id !== serviceId),
          total: old.total - 1
        };
      });

      queryClient.setQueryData(['services-status'], (old) => {
        if (!old) return old;
        return old.filter(s => s.id !== serviceId);
      });

      console.log("Updated all cache entries");

      return { previousServicesData, previousStatusData };
    },

    onError: (err, serviceId, context) => {
      console.log("Error occurred, rolling back cache");

      if (context?.previousServicesData) {
        context.previousServicesData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      if (context?.previousStatusData) {
        queryClient.setQueryData(['services-status'], context.previousStatusData);
      }
    },

    onSettled: () => {
      console.log("onSettled: invalidating queries");
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['services-status'] });
    }
  });
};