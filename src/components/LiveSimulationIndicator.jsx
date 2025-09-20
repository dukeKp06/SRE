import { useState, useEffect } from 'react';
import {  Zap } from 'lucide-react';
import { registerSimulationCallback } from '../api/mockApi';
import { motion, AnimatePresence } from 'framer-motion';

const LiveSimulationIndicator = () => {
  const [recentEvents, setRecentEvents] = useState([]);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const unregister = registerSimulationCallback((event) => {
      setIsActive(true);
      setRecentEvents(prev => [event, ...prev.slice(0, 4)]); // Keep only last 5 events
      
      // Reset activity indicator after 2 seconds
      setTimeout(() => setIsActive(false), 2000);
    });

    return unregister;
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg border p-4 max-w-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${isActive ? 'text-yellow-500' : 'text-gray-400'}`} />
            <span className="text-sm font-medium text-gray-700">Live Simulation</span>
          </div>
          <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
        </div>
        
        <div className="space-y-2 max-h-32 overflow-y-auto">
          <AnimatePresence>
            {recentEvents.map((event, index) => (
              <motion.div
                key={`${event.service}-${event.timestamp.getTime()}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="text-xs text-gray-600 p-2 bg-gray-50 rounded"
              >
                <div className="font-medium">{event.service}</div>
                <div className="text-gray-500">
                  {event.from} → {event.to}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {recentEvents.length === 0 && (
            <div className="text-xs text-gray-500 italic">
              Waiting for events...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveSimulationIndicator;
