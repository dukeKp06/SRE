// Service types and status constants
export const SERVICE_TYPES = ['API', 'Database', 'Cache', 'Queue', 'Storage', 'Gateway'];
export const SERVICE_STATUSES = ['Online', 'Offline', 'Degraded'];

// Event types for realistic simulation
export const EVENT_TYPES = [
  'status_change',
  'deployment',
  'incident',
  'maintenance',
  'scaling_event',
  'health_check',
  'alert_triggered',
  'alert_resolved'
];

// Event message templates for different event types
export const EVENT_MESSAGE_TEMPLATES = {
  status_change: [
    'Service status automatically updated by health monitor',
    'Status change detected by monitoring system',
    'Health check triggered status update',
    'Automatic failover completed successfully'
  ],
  deployment: [
    'New version deployed successfully to production',
    'Rolling deployment completed without issues',
    'Hotfix deployed to resolve critical issue',
    'Feature release deployed to all instances'
  ],
  incident: [
    'Performance degradation detected by monitoring',
    'High error rate triggered incident response',
    'Memory leak detected and logged',
    'Database connection timeout issues detected'
  ],
  maintenance: [
    'Scheduled maintenance window completed',
    'System updates applied successfully',
    'Database optimization completed',
    'Security patches installed successfully'
  ],
  scaling_event: [
    'Auto-scaling triggered due to high load',
    'Scaling down during low traffic period',
    'Manual scaling adjustment applied',
    'Load balancer configuration updated'
  ],
  health_check: [
    'Routine health check completed successfully',
    'Service responding normally to health probes',
    'All dependencies are healthy and accessible',
    'System resources within normal parameters'
  ],
  alert_triggered: [
    'High CPU usage alert triggered',
    'Memory usage threshold exceeded',
    'Response time alert activated',
    'Error rate spike detected'
  ],
  alert_resolved: [
    'Performance alert automatically resolved',
    'System metrics returned to normal levels',
    'Alert condition cleared successfully',
    'Service performance restored'
  ]
};

// Pre-defined realistic service names
export const REALISTIC_SERVICE_NAMES = [
  'user-authentication-api',
  'payment-processor-service',
  'notification-delivery-service',
  'file-storage-gateway',
  'data-analytics-engine',
  'search-indexing-service',
  'recommendation-engine',
  'inventory-tracking-service',
  'order-management-api',
  'shipping-calculator-service',
  'email-dispatch-service',
  'sms-notification-gateway',
  'video-streaming-service',
  'real-time-chat-service',
  'backup-orchestrator',
  'monitoring-agent',
  'log-aggregation-service',
  'metrics-collection-service',
  'rate-limiting-gateway',
  'load-balancer-proxy',
  'api-gateway-service',
  'session-management-service',
  'cache-layer-service',
  'primary-database-cluster',
  'replica-database-service',
  'queue-processing-worker',
  'image-processing-service',
  'document-conversion-api',
  'security-scanning-service',
  'audit-logging-service'
];

// Pre-defined descriptions for services
export const SERVICE_DESCRIPTIONS = [
  'Handles user authentication and authorization',
  'Processes payment transactions securely',
  'Manages notification delivery across channels',
  'Provides secure file storage and retrieval',
  'Analyzes data and generates insights',
  'Indexes content for fast search capabilities',
  'Generates personalized recommendations',
  'Tracks inventory levels and movements',
  'Manages order lifecycle and processing',
  'Calculates shipping costs and delivery times',
  'Dispatches email communications',
  'Sends SMS notifications to users',
  'Streams video content to clients',
  'Enables real-time messaging features',
  'Orchestrates automated backup operations',
  'Monitors system health and performance',
  'Aggregates logs from multiple sources',
  'Collects and stores system metrics',
  'Controls API request rate limits',
  'Distributes traffic across servers',
  'Routes and manages API requests',
  'Handles user session state',
  'Provides fast data caching layer',
  'Primary database for core operations',
  'Read replica for improved performance',
  'Processes background job queues',
  'Handles image resizing and optimization',
  'Converts documents between formats',
  'Scans for security vulnerabilities',
  'Records system audit events'
];

