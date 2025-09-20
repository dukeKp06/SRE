import React, { useEffect, useRef, useCallback } from 'react';
import LoadingSpinner from './LoadingSpinner';

const InfiniteScroll = ({ 
  items, 
  renderItem, 
  loadMore, 
  hasMore, 
  threshold = 100,
  className = ''
}) => {
  const containerRef = useRef(null);
  const loadingRef = useRef(false);

  const handleScroll = useCallback(() => {
    if (!containerRef.current || loadingRef.current || !hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    
    if (scrollHeight - scrollTop - clientHeight < threshold) {
      loadingRef.current = true;
      loadMore().finally(() => {
        loadingRef.current = false;
      });
    }
  }, [loadMore, hasMore, threshold]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div 
      ref={containerRef}
      className={`max-h-96 overflow-y-auto ${className}`}
    >
      <div className="space-y-4">
        {items.map(renderItem)}
        
        {hasMore && (
          <div className="flex justify-center py-4">
            <LoadingSpinner size="md" />
          </div>
        )}
        
        {!hasMore && items.length > 0 && (
          <div className="text-center py-4 text-sm text-gray-500">
            No more events to load
          </div>
        )}
      </div>
    </div>
  );
};

export default InfiniteScroll;
