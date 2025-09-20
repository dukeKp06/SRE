import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useService } from '../hooks/useServices'; // Assuming mockApi is used inside this
import { useInfiniteQuery } from '@tanstack/react-query'; // Import useInfiniteQuery
import { mockApi } from '../api/mockApi'; // We'll call the API directly
import { ArrowLeft, Clock, User, Tag } from 'lucide-react';

import StatusBadge from './StatusBadge';
import LoadingSpinner from './LoadingSpinner';
import InfiniteScroll from './InfiniteScroll';

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();


  const { data: service, isLoading: serviceLoading, error: serviceError } = useService(id);


  const {
    data: infiniteEventsData,
    isLoading: eventsLoading,
    error: eventsError,
    fetchNextPage, 
    hasNextPage,   
  } = useInfiniteQuery({
    queryKey: ['service-events', id],
    
    queryFn: ({ pageParam = 1 }) => mockApi.getServiceEvents(id, { page: pageParam }),
    initialPageParam: 1,
    
    getNextPageParam: (lastPage) => {
      
      if (lastPage.hasMore) {
        return lastPage.page + 1;
      }
      return undefined; 
    },
    enabled: !!id, 
  });


  const events = infiniteEventsData?.pages.flatMap(page => page.data) ?? [];


  // Only show loading screen if no data at all (not even stale data)
  if (serviceLoading && !service) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <span className="ml-3 text-gray-600">Loading service details...</span>
      </div>
    );
  }

  if (serviceError) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Failed to load service: {serviceError.message}</div>
        <button
          onClick={() => navigate('/services')}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Back to Services
        </button>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-600 mb-4">Service not found</div>
        <button
          onClick={() => navigate('/services')}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Back to Services
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/services')}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{service.name}</h1>
            {serviceLoading && (
              <LoadingSpinner size="sm" />
            )}
          </div>
          <p className="text-gray-600">
            Service Details & Events
            {serviceLoading && <span className="text-blue-600 ml-2">(Updating...)</span>}
          </p>
        </div>
      </div>

      {/* Service Info Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
            <StatusBadge status={service.status} size="md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Type</label>
            <span className="inline-flex px-3 py-1.5 text-sm font-medium bg-gray-100 text-gray-800 rounded-full">
              {service.type}
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
            <p className="text-sm text-gray-900">{new Date(service.updatedAt).toLocaleString()}</p>
          </div>
        </div>
        
        {service.description && (
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-500 mb-1">Description</label>
            <p className="text-gray-900">{service.description}</p>
          </div>
        )}
      </div>

      {/* Events Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Event History</h2>
          <p className="text-sm text-gray-600 mt-1">
            Historical status changes and events for this service
          </p>
        </div>

        <div className="p-6">
          {eventsLoading && events.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
              <span className="ml-3 text-gray-600">Loading events...</span>
            </div>
          ) : eventsError ? (
            <div className="text-center py-8">
              <div className="text-red-600">Failed to load events: {eventsError.message}</div>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No events found for this service
            </div>
          ) : (
            // --- FIX: Pass the new props from useInfiniteQuery ---
            <InfiniteScroll
              items={events}
              loadMore={fetchNextPage} // Use fetchNextPage from the hook
              hasMore={hasNextPage}     // Use hasNextPage from the hook
              renderItem={(event) => (
                <div key={event.id} className="border-l-4 border-blue-200 pl-4 pb-6 last:pb-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <StatusBadge status={event.status} size="sm" />
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                          {event.type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-gray-900 font-medium mb-1">{event.message}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {event.metadata?.user || 'System'}
                        </div>
                        {event.metadata?.version && (
                          <div className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            v{event.metadata.version}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;