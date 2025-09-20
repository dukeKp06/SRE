import { fakerEN as faker } from '@faker-js/faker';
import { 
  SERVICE_TYPES, 
  SERVICE_STATUSES, 
  EVENT_TYPES, 
  REALISTIC_SERVICE_NAMES, 
  SERVICE_DESCRIPTIONS, 
  EVENT_MESSAGE_TEMPLATES
} from '../data/serviceData';


let services = Array.from({ length: 25 }, (_, index) => {
  return {
    id: index + 1,
    name: REALISTIC_SERVICE_NAMES[index] || `service-${index + 1}`,
    type: faker.helpers.arrayElement(SERVICE_TYPES),
    status: faker.helpers.weightedArrayElement([
      { weight: 70, value: 'Online' },
      { weight: 20, value: 'Degraded' },
      { weight: 10, value: 'Offline' }
    ]),
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent(),
    description: SERVICE_DESCRIPTIONS[index] || 'Microservice component of the TuriumCorp platform',
    responseTime: faker.number.int({ min: 50, max: 2000 }),
    uptime: faker.number.float({ min: 95.0, max: 100.0, multipleOf: 0.01 })
  };
});

// Generate mock events for each service with content
const generateEvents = (serviceId, count = 50) => {
  return Array.from({ length: count }, (_, index) => {
    const eventType = faker.helpers.arrayElement(EVENT_TYPES);
    const status = faker.helpers.arrayElement(SERVICE_STATUSES);
    const messageTemplate = faker.helpers.arrayElement(EVENT_MESSAGE_TEMPLATES[eventType]);
    
    return {
      id: `${serviceId}-${index + 1}`,
      serviceId,
      type: eventType,
      status: eventType === 'status_change' ? status : faker.helpers.arrayElement(SERVICE_STATUSES),
      message: messageTemplate,
      timestamp: faker.date.past({ days: 30 }),
      metadata: {
        user: eventType === 'deployment' ? `engineer@turiumcorp.com` : 'system',
        version: eventType === 'deployment' ? faker.system.semver() : undefined,
        responseTime: eventType === 'health_check' ? `${faker.number.int({ min: 50, max: 500 })}ms` : undefined,
        severity: ['status_change', 'incident', 'alert_triggered'].includes(eventType) 
          ? faker.helpers.arrayElement(['low', 'medium', 'high', 'critical']) 
          : undefined,
        region: faker.helpers.arrayElement(['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1']),
        environment: faker.helpers.arrayElement(['production', 'staging', 'development'])
      }
    };
  }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};


const serviceEvents = {};
services.forEach(service => {
  serviceEvents[service.id] = generateEvents(service.id);
});


let simulationCallbacks = [];

const addToSimulationLog = (message) => {
  console.log(`[TuriumCorp SRE Simulation] ${new Date().toLocaleTimeString()}: ${message}`);
};

// Simulate network delay and potential errors
const simulateNetworkCall = async (data, errorRate = 0.05) => {
  const delay = faker.number.int({ min: 300, max: 1000 });
  await new Promise(resolve => setTimeout(resolve, delay));
  
  if (Math.random() < errorRate) { // 0 to 1 random number making error probability 5%
    throw new Error('Network error: Unable to connect to service endpoint');
  }
  
  return data;
};

// Enhanced status update simulation with realistic patterns
const updateRandomStatuses = () => {
  const totalServices = services.length;
  let updatedCount = 0;

  services = services.map(service => {
    // Different probabilities based on current status
    let updateChance;
    switch (service.status) {
      case 'Online':
        updateChance = 0.08; // 8% chance to change from Online
        break;
      case 'Degraded':
        updateChance = 0.25; // 25% chance to change from Degraded
        break;
      case 'Offline':
        updateChance = 0.40; // 40% chance to change from Offline
        break;
      default:
        updateChance = 0.1;
    }

    if (Math.random() < updateChance) {
      let newStatus;
      
      
      if (service.status === 'Online') {
        newStatus = faker.helpers.weightedArrayElement([
          { weight: 70, value: 'Degraded' },
          { weight: 30, value: 'Offline' }
        ]);
      } else if (service.status === 'Degraded') {
        newStatus = faker.helpers.weightedArrayElement([
          { weight: 60, value: 'Online' },
          { weight: 40, value: 'Offline' }
        ]);
      } else { // Offline
        newStatus = faker.helpers.weightedArrayElement([
          { weight: 80, value: 'Online' },
          { weight: 20, value: 'Degraded' }
        ]);
      }

      if (newStatus !== service.status) {
        updatedCount++;
        
        
        const newEvent = {
          id: `${service.id}-${Date.now()}`,
          serviceId: service.id,
          type: 'status_change',
          status: newStatus,
          message: `Service ${service.name} transitioned from ${service.status} to ${newStatus} status`,
          timestamp: new Date(),
          metadata: {
            user: 'system',
            previousStatus: service.status,
            severity: newStatus === 'Offline' ? 'critical' : newStatus === 'Degraded' ? 'medium' : 'low',
            responseTime: `${faker.number.int({ min: 100, max: 3000 })}ms`,
            region: faker.helpers.arrayElement(['us-east-1', 'us-west-2', 'eu-west-1']),
            triggeredBy: 'health-monitor'
          }
        };
        
        serviceEvents[service.id].unshift(newEvent);
        
        // Notify callbacks
        simulationCallbacks.forEach(callback => {
          try {
            callback({
              type: 'status_change',
              service: service.name,
              from: service.status,
              to: newStatus,
              timestamp: new Date()
            });
          } catch (error) {
            console.error('Simulation callback error:', error);
          }
        });

        addToSimulationLog(`${service.name}: ${service.status} → ${newStatus}`);
        
        return { 
          ...service, 
          status: newStatus, 
          updatedAt: new Date(),
          responseTime: faker.number.int({ min: 50, max: 2000 }),
          uptime: newStatus === 'Online' 
            ? faker.number.float({ min: 99.0, max: 100.0, multipleOf: 0.01 })
            : faker.number.float({ min: 85.0, max: 99.0, multipleOf: 0.01 })
        };
      }
    }
    return service;
  });

  if (updatedCount > 0) {
    addToSimulationLog(`Status update cycle completed: ${updatedCount}/${totalServices} services updated`);
  }
};

// Simulate random incidents and events with messages
const simulateRandomEvents = () => {
  const randomService = faker.helpers.arrayElement(services);
  const eventTypes = ['deployment', 'maintenance', 'scaling_event', 'health_check'];
  const eventType = faker.helpers.arrayElement(eventTypes);
  
  const eventMessages = {
    deployment: `Successfully deployed new version to ${randomService.name}`,
    maintenance: `Completed routine maintenance on ${randomService.name}`,
    scaling_event: `Auto-scaling adjustment applied to ${randomService.name}`,
    health_check: `Health check completed successfully for ${randomService.name}`
  };

  const newEvent = {
    id: `${randomService.id}-${Date.now()}-${eventType}`,
    serviceId: randomService.id,
    type: eventType,
    status: randomService.status,
    message: eventMessages[eventType],
    timestamp: new Date(),
    metadata: {
      user: eventType === 'deployment' ? 'engineer@turiumcorp.com' : 'system',
      version: eventType === 'deployment' ? faker.system.semver() : undefined,
      instances: eventType === 'scaling_event' ? `${faker.number.int({ min: 2, max: 10 })} instances` : undefined,
      duration: eventType === 'maintenance' ? `${faker.number.int({ min: 5, max: 30 })} minutes` : undefined,
      region: faker.helpers.arrayElement(['us-east-1', 'us-west-2', 'eu-west-1'])
    }
  };
  
  serviceEvents[randomService.id].unshift(newEvent);
  addToSimulationLog(`Generated ${eventType.replace('_', ' ')} event for ${randomService.name}`);
};


console.log('[TuriumCorp SRE Dashboard] Starting live simulation with locale...');


setInterval(updateRandomStatuses, faker.number.int({ min: 10000, max: 15000 }));

// Random events every 20-30 seconds
setInterval(simulateRandomEvents, faker.number.int({ min: 20000, max: 30000 }));

// Register simulation callback
export const registerSimulationCallback = (callback) => {
  simulationCallbacks.push(callback);
  return () => {
    simulationCallbacks = simulationCallbacks.filter(cb => cb !== callback);
  };
};

export const mockApi = {
  // Get services with filtering and pagination
  getServices: async ({ page = 1, limit = 10, status, name_like } = {}) => {
    let filteredServices = [...services];
    
    if (status) {
      filteredServices = filteredServices.filter(service => service.status === status);
    }
    
    if (name_like) {
      filteredServices = filteredServices.filter(service => 
        service.name.toLowerCase().includes(name_like.toLowerCase())
      );
    }
    
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedServices = filteredServices.slice(start, end);
    
    return simulateNetworkCall({
      data: paginatedServices,
      total: filteredServices.length,
      page,
      limit,
      totalPages: Math.ceil(filteredServices.length / limit)
    });
  },

  // Get single service
  getService: async (id) => {
    const service = services.find(s => s.id === parseInt(id));
    if (!service) {
      throw new Error('Service not found in the system');
    }

    const serviceSnapshot = JSON.parse(JSON.stringify(service));
    return simulateNetworkCall(serviceSnapshot);
  },

  // Get service status (for polling)
  getServicesStatus: async () => {
    const statusData = services.map(({ id, status, updatedAt, responseTime, uptime }) => ({
      id,
      status,
      updatedAt,
      responseTime,
      uptime
    }));
    return simulateNetworkCall(statusData);
  },

  // Create service
  createService: async (serviceData) => {
    const newService = {
      id: Math.max(...services.map(s => s.id)) + 1,
      ...serviceData,
      status: 'Online',
      createdAt: new Date(),
      updatedAt: new Date(),
      description: serviceData.description || 'New microservice component',
      responseTime: faker.number.int({ min: 50, max: 500 }),
      uptime: 100.0
    };
    
    services.push(newService);
    serviceEvents[newService.id] = generateEvents(newService.id, 10);
    
    addToSimulationLog(`Created new service: ${newService.name}`);
    
    return simulateNetworkCall(newService);
  },

  // Update service
  updateService: async (id, serviceData) => {
    const index = services.findIndex(s => s.id === parseInt(id));
    if (index === -1) {
      throw new Error('Service not found in the system');
    }
    
    const oldName = services[index].name;
    services[index] = {
      ...services[index],
      ...serviceData,
      updatedAt: new Date()
    };
    
    addToSimulationLog(`Updated service: ${oldName} → ${services[index].name}`);
    
    return simulateNetworkCall(services[index]);
  },

  // Delete service
  deleteService: async (id) => {
    const index = services.findIndex(s => s.id === parseInt(id));
    if (index === -1) {
      throw new Error('Service not found in the system');
    }
    
    const serviceName = services[index].name;
    services.splice(index, 1);
    delete serviceEvents[id];
    
    addToSimulationLog(`Deleted service: ${serviceName}`);
    
    return simulateNetworkCall({ success: true });
  },

  // Get service events with pagination
  getServiceEvents: async (serviceId, { page = 1, limit = 20 } = {}) => {
    const events = serviceEvents[serviceId] || [];
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedEvents = events.slice(start, end);
    
    return simulateNetworkCall({
      data: paginatedEvents,
      total: events.length,
      page,
      limit,
      totalPages: Math.ceil(events.length / limit),
      hasMore: end < events.length
    });
  }
};
