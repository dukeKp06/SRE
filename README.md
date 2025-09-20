# TuriumCorp SRE Dashboard

A proof-of-concept for a modern, live, and highly responsive dashboard for Site Reliability Engineering (SRE) teams to monitor the health and status of microservices in real-time. This project emphasizes a robust state management architecture, a professional user experience, and clean, maintainable code.

## 🚀 Quick Start

### **How to Run the Program**

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   ```
   http://localhost:5173
   ```

**That's it!** The dashboard will start with:
- ✅ **25 mock services** with realistic data
- ✅ **Live status simulation** (services change status every 10-15 seconds)
- ✅ **Real-time polling** (dashboard updates every 15 seconds)
- ✅ **Full CRUD operations** (create, edit, delete services)
- ✅ **Infinite scroll events** (click any service for details)

## ✨ Core Features

-   **Live Dashboard**: A clean, well-organized table displaying all monitored services, their status, type.
-   **Real-time Updates**: Automatically polls for status updates every 15 seconds (when the tab is active) and immediately refreshes data on window focus, ensuring engineers always see the most current state without manual intervention.
-   **Advanced State Management**: Leverages **React Query** for intelligent data fetching, caching, and synchronization, providing a fast and seamless user experience.
-   **Optimistic UI Updates**: CRUD (Create, Read, Update, Delete) operations feel instantaneous. The UI updates immediately, with changes reverting automatically if the backend operation fails.
-   **Service Details & Event History**: A dedicated view for each service, featuring an **infinite-scrolling** list of historical events for high-performance viewing of large datasets.
-   **Performant Filtering & Searching**: Instantly filter services by status or search by name without full-page reloads. Search functionality includes intelligent debouncing (400ms) to optimize API calls and prevent excessive requests while typing.
-   **Professional UI/UX**: A polished, intuitive, and aesthetically pleasing interface built with **Tailwind CSS** and enhanced with subtle animations from **Framer Motion**. The layout is fully responsive for desktop, tablet, and mobile devices.
-   **Realistic Mock API**: A built-in mock API that simulates network latency (300ms - 1000ms) and a ~5% random failure rate to rigorously test loading and error states.

---

## 🏗️ Architectural Decisions & Tech Stack

This project was built with a focus on modern frontend best practices, particularly around state management and UI development.

### Tech Stack

-   **Framework**: [React](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **State Management**: [TanStack Query (React Query)](https://tanstack.com/query/latest)
-   **Routing**: [React Router](https://reactrouter.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Animations**: [Framer Motion](https://www.framer.com/motion/)

### Why TanStack Query (React Query)?

**The Problem:** Building a "live" dashboard with traditional React state management would require:
```javascript
// ❌ The old way - complex and error-prone
const [services, setServices] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  // Manual polling every 15 seconds
  const interval = setInterval(async () => {
    setLoading(true);
    try {
      const data = await fetch('/api/services');
      setServices(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, 15000);
  
  return () => clearInterval(interval);
}, []);

// Plus: manual cache management, optimistic updates, error handling...
```

**The Solution:** TanStack Query eliminates all this complexity:
```javascript
// ✅ The TanStack way - declarative and powerful
const { data: services, isLoading, error } = useQuery({
  queryKey: ['services'],
  queryFn: () => mockApi.getServices(),
  refetchInterval: 15 * 1000, // Auto-polling
  staleTime: 5 * 60 * 1000,   // Smart caching
  refetchOnWindowFocus: true,  // Auto-refresh on focus
});

// Optimistic updates, error handling, cache management - all built-in!
```

**Why This Matters for SRE Dashboard:**
- ✅ **"Live" Feel**: Automatic polling, window focus refresh, background updates
- ✅ **Performance**: Smart caching prevents unnecessary API calls
- ✅ **Reliability**: Built-in error handling, retry logic, offline support
- ✅ **UX**: Optimistic updates make CRUD operations feel instant
- ✅ **Developer Experience**: 90% less boilerplate code

### State Management Strategy

The core of this application is its state management strategy, which separates **Server State** from **Client State**.

-   **Server State** (data from the API) is managed entirely by **TanStack Query**. This is the most critical architectural choice.
    -   **Caching & Performance**: Queries are cached to avoid redundant network requests. Navigating between views is instantaneous as cached data is served first, while fresh data is fetched in the background (`stale-while-revalidate`).
    -   **"Live" Data**: The "live" feel is achieved through `refetchOnWindowFocus` and a `refetchInterval` of 15 seconds. This interval is intelligently paused when the user navigates away from the browser tab (via our custom `useDocumentVisibility` hook), conserving resources.
    -   **Optimistic Updates**: For mutations (Create, Update, Delete), we use React Query's `onMutate` to update the UI *before* the API call completes. This makes the application feel incredibly responsive. If the API call fails, React Query automatically rolls the UI back to its previous state.

-   **Client State** (e.g., modal visibility, form inputs) is managed locally within components using React's built-in `useState` hook. This keeps UI state co-located with the components that need it, simplifying logic.

### UI & Component Architecture

-   **Component-Driven**: The UI is broken down into small, reusable components (`StatusBadge`, `Pagination`, `ServiceModal`, etc.) with clear responsibilities.
-   **Utility-First Styling**: Tailwind CSS is used for all styling. This allows for rapid development and ensures visual consistency without writing custom CSS.
-   **Custom Hooks**: Logic is abstracted into custom hooks (e.g., `useServices`, `useDocumentVisibility`, `useDebounce`) to keep components clean and promote code reuse.

---

## 📜 Available Scripts

-   `npm dev`: Starts the development server with Hot Module Replacement (HMR).
-   `npm build`: Bundles the application for production.
-   `npm lint`: Lints the codebase using ESLint.
-   `npm preview`: Serves the production build locally for testing.
-   `npm test`: Runs unit and integration tests.
-   `npm test:coverage`: Runs tests with coverage report.

---

## 📁 Project Structure

```
/
├── public/
├── src/
│   ├── api/
│   │   └── mockApi.js      # The heart of the data simulation
│   ├── components/         # Reusable React components
│   │   ├── Dashboard.jsx
│   │   ├── Layout.jsx
│   │   ├── Pagination.jsx
│   │   ├── ServiceDetails.jsx
│   │   ├── ServiceModal.jsx
│   │   └── ...
│   ├── hooks/              # Custom React hooks
│   │   ├── useDocumentVisibility.js
│   │   ├── useDebounce.js  # Debouncing utility hook
│   │   └── useServices.js  # All React Query logic
│   ├── App.jsx             # Main app component with routing
│   ├── index.css           # Tailwind CSS directives
│   └── main.jsx            # Application entry point
├── .eslintrc.cjs
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🔮 Future Enhancements

-   **Connect to a Real Backend**: Replace the mock API with real API endpoints.
-   **Authentication**: Implement user authentication and authorization (e.g., JWT, OAuth).
-   **WebSockets**: For true real-time updates, replace polling with a WebSocket connection.
-   **Data Visualization**: Add charts and graphs (e.g., using `echarts-for-react`) to visualize historical performance data.
-   **End-to-End Testing**: Implement E2E tests with Cypress or Playwright.
-   **Performance Monitoring**: Add performance monitoring and error tracking (e.g., Sentry)
-   **Internationalization**: Add support for multiple languages using i18n
-   **Theme Support**: Add light/dark mode and custom theme support
-   **Service Dependencies**: Visualize service dependencies and impact analysis
-   **Metrics Dashboard**: Add detailed metrics and performance analytics

---

## 🔗 MockApi Usage & Rendering Map

### **API Endpoints & Component Integration**

#### **1. `mockApi.getServices()`**
- **Used by:** `useServices()` hook in `src/hooks/useServices.js`
- **Rendered in:** `ServiceTable.jsx` component
- **Purpose:** Fetches paginated and filtered services list for the main table
- **Features:** Supports pagination, status filtering, and name search

#### **2. `mockApi.getServicesStatus()`**
- **Used by:** `useServicesStatus()` hook in `src/hooks/useServices.js`
- **Rendered in:** `Dashboard.jsx` component (service count cards)
- **Purpose:** Fetches status data for ALL services to calculate counts (Total, Online, Degraded, Offline)
- **Features:** Auto-refreshes every 15 seconds, powers the stats cards

#### **3. `mockApi.getService(id)` + Single Source of Truth Architecture**
- **Used by:** `useService(id)` hook in `src/hooks/useServices.js`
- **Rendered in:** `ServiceDetails.jsx` component
- **Purpose:** Fetches detailed information for a single service with live status updates
- **Features:** Shows service info card with status, type, description, last updated

**🔄 How `useService` Works (Single Source of Truth):**
```
// In useService(id) hook:
1. Fetch service details → mockApi.getService(id) (cached 10 minutes)
2. Poll status updates → mockApi.getServicesStatus() (every 15 seconds)
3. Merge status data → Combine service details + live status
4. Return merged data → Always shows current status from single source
```

**Why This Architecture?**
- **Consistent Status**: Service list and details always show identical status
- **Efficient**: Only status data polled frequently, heavy service data cached longer
- **Requirements Compliant**: Avoids "refetching entire service list on every status poll"
- **Cache Coherence**: No sync issues between different vie

#### **4. `mockApi.createService()`**
- **Used by:** `useCreateService()` mutation in `src/hooks/useServices.js`
- **Triggered from:** "Add Service" button in `ServiceTable.jsx` → opens `ServiceModal.jsx`
- **Purpose:** Creates new services with optimistic UI updates
- **Features:** Updates both service table and count cards instantly

#### **5. `mockApi.updateService(id, data)`**
- **Used by:** `useUpdateService()` mutation in `src/hooks/useServices.js`
- **Triggered from:** Edit button (pencil icon) in `ServiceTable.jsx` → opens `ServiceModal.jsx`
- **Purpose:** Updates existing service information
- **Features:** Optimistic updates for both table and individual service views

#### **6. `mockApi.deleteService(id)`**
- **Used by:** `useDeleteService()` mutation in `src/hooks/useServices.js`
- **Triggered from:** Delete button (trash icon) in `ServiceTable.jsx`
- **Purpose:** Removes services with confirmation dialog
- **Features:** Optimistic removal from table with rollback on failure

#### **7. `mockApi.getServiceEvents(serviceId, {page, limit})`**
- **Used by:** `useInfiniteQuery` directly in `ServiceDetails.jsx`
- **Rendered in:** `ServiceDetails.jsx` → `InfiniteScroll.jsx` component
- **Purpose:** Fetches paginated event history for a specific service
- **Features:** Infinite scrolling, shows events with timestamps, metadata, and status changes

### **Component Rendering Flow**
```
App.jsx
├── Dashboard.jsx (uses useServicesStatus for count cards)
│   └── ServiceTable.jsx (uses useServices for table data)
│       ├── ServiceModal.jsx (uses create/update mutations)
│       └── ServiceFilters.jsx (filters the useServices query)
│
└── ServiceDetails.jsx (uses useService + direct useInfiniteQuery)
    └── InfiniteScroll.jsx (renders the paginated events)
```

### **Data Flow Summary**
- **Dashboard stats** ← `getServicesStatus()`
- **Service table** ← `getServices()` with filters
- **Service details** ← `getService(id)`
- **Event history** ← `getServiceEvents(id, pagination)`
- **CRUD operations** ← `createService()`, `updateService()`, `deleteService()`

### **Performance Optimizations**
- **Debounced Search**: Search input uses a custom `useDebounce` hook with 400ms delay to prevent excessive API calls while typing
- **Smart Caching**: React Query caches data with 5-minute stale time and intelligent background updates
- **Optimistic Updates**: CRUD operations update the UI immediately with automatic rollback on failure
- **Efficient Polling**: Status updates use separate endpoint to avoid refetching entire service list

The mock API simulates a real backend with network delays, error rates, and live status updates that automatically change service states every 10-15 seconds!

---

## 📋 **Event Data Structure & Templates**

### **How Service Events Are Generated**

The dashboard shows realistic event history for each service. Here's how the event data is structured:

#### **Event Types → Message Templates:**

```javascript
// 1. STATUS_CHANGE Events
{
  type: "status_change",
  status: "Degraded", 
  message: "Service status automatically updated by health monitor",
  metadata: { 
    user: "system", 
    previousStatus: "Online",
    severity: "medium" 
  }
}

// 2. DEPLOYMENT Events  
{
  type: "deployment",
  status: "Online",
  message: "New version deployed successfully to production", 
  metadata: { 
    user: "engineer@turiumcorp.com",
    version: "v2.1.4",
    region: "us-east-1" 
  }
}

// 3. INCIDENT Events
{
  type: "incident", 
  status: "Offline",
  message: "High error rate triggered incident response",
  metadata: { 
    user: "system",
    severity: "critical",
    responseTime: "2500ms" 
  }
}

// 4. MAINTENANCE Events
{
  type: "maintenance",
  status: "Online", 
  message: "Scheduled maintenance window completed",
  metadata: { 
    user: "system",
    duration: "15 minutes",
    environment: "production" 
  }
}

// 5. SCALING Events
{
  type: "scaling_event",
  status: "Online",
  message: "Auto-scaling triggered due to high load", 
  metadata: { 
    user: "system",
    instances: "8 instances",
    region: "us-west-2" 
  }
}
```

#### **Event Generation Logic:**
- **50 events per service** generated on startup
- **Random event types** with realistic message templates  
- **Contextual metadata** based on event type
- **Chronological ordering** (newest first)
- **Infinite scroll pagination** (20 events per page)

#### **What Makes Events Realistic:**
- ✅ **Deployment events** have version numbers and engineer emails
- ✅ **Incidents** include severity levels and response times  
- ✅ **Maintenance** shows duration and environment info
- ✅ **Status changes** track previous state and system triggers
- ✅ **Scaling events** display instance counts and regions

This creates a realistic SRE dashboard experience where each service has a rich history of operational events!

---

## 🎲 **Faker.js Integration for Realistic Data**

### **Why Faker.js?**

To create a convincing SRE dashboard demo, we needed realistic data that feels like a real production environment. **Faker.js** generates authentic-looking data that makes the dashboard feel genuine rather than obviously fake.

### **How Faker.js is Used Throughout the App:**

#### **1. Service Generation (Initial Data):**
```javascript
// Creating 25 realistic services on startup
const service = {
  type: faker.helpers.arrayElement(['API', 'Database', 'Cache', 'Queue']),
  status: faker.helpers.weightedArrayElement([
    { weight: 70, value: 'Online' },    // 70% chance
    { weight: 20, value: 'Degraded' },  // 20% chance  
    { weight: 10, value: 'Offline' }    // 10% chance
  ]),
  createdAt: faker.date.past({ years: 2 }),        // Random date in past 2 years
  updatedAt: faker.date.recent(),                  // Recent timestamp
  responseTime: faker.number.int({ min: 50, max: 2000 }),  // 50-2000ms
  uptime: faker.number.float({ min: 95.0, max: 100.0 })    // 95-100% uptime
};
```

#### **2. Event History Generation:**
```javascript
// Creating 50 realistic events per service
const event = {
  type: faker.helpers.arrayElement(EVENT_TYPES),           // Random event type
  status: faker.helpers.arrayElement(SERVICE_STATUSES),    // Random status
  timestamp: faker.date.past({ days: 30 }),               // Last 30 days
  metadata: {
    version: faker.system.semver(),                        // v2.1.4, v1.8.2, etc.
    severity: faker.helpers.arrayElement(['low', 'medium', 'high', 'critical']),
    region: faker.helpers.arrayElement(['us-east-1', 'us-west-2', 'eu-west-1']),
    environment: faker.helpers.arrayElement(['production', 'staging', 'development'])
  }
};
```

#### **3. Live Simulation (Real-time Updates):**
```javascript
// Realistic status transitions with weighted probabilities
const newStatus = faker.helpers.weightedArrayElement([
  { weight: 60, value: 'Online' },     // More likely to recover
  { weight: 40, value: 'Offline' }     // Less likely to fail completely
]);

// Realistic performance metrics
responseTime: faker.number.int({ min: 50, max: 2000 }),
uptime: faker.number.float({ min: 85.0, max: 99.0 })
```

#### **4. Network Simulation:**
```javascript
// Simulates real API latency and failures
const simulateNetworkCall = async (data) => {
  const delay = faker.number.int({ min: 300, max: 1000 });  // 300-1000ms delay
  await new Promise(resolve => setTimeout(resolve, delay));
  
  if (Math.random() < 0.05) {  // 5% failure rate
    throw new Error('Network error: Unable to connect to service endpoint');
  }
};
```

#### **5. Dynamic Event Generation:**
```javascript
// Creates new events during simulation
const randomService = faker.helpers.arrayElement(services);  // Pick random service
const eventType = faker.helpers.arrayElement(eventTypes);    // Pick random event type
const version = faker.system.semver();                       // Generate version like v3.2.1
const instances = faker.number.int({ min: 2, max: 10 });     // 2-10 instances
```

### **Faker.js Features Used:**

| **Faker Method** | **Purpose** | **Example Output** |
|------------------|-------------|-------------------|
| `faker.helpers.arrayElement()` | Random selection from array | `'API'`, `'Database'`, `'Online'` |
| `faker.helpers.weightedArrayElement()` | Weighted random selection | 70% Online, 20% Degraded, 10% Offline |
| `faker.date.past()` | Past dates/timestamps | `2023-08-15T14:30:00Z` |
| `faker.date.recent()` | Recent timestamps | `2024-01-20T09:15:30Z` |
| `faker.number.int()` | Random integers | `1250` (response time in ms) |
| `faker.number.float()` | Random decimals | `98.47` (uptime percentage) |
| `faker.system.semver()` | Semantic versions | `v2.1.4`, `v1.8.2` |

### **Why This Approach Works:**

- ✅ **Realistic Distributions**: Services are mostly online (70%), some degraded (20%), few offline (10%)
- ✅ **Authentic Timestamps**: Events span realistic timeframes (30 days, 2 years)
- ✅ **Believable Metrics**: Response times and uptime percentages feel real
- ✅ **Production-like Behavior**: Status changes follow realistic patterns
- ✅ **Consistent Randomness**: Same seed produces same data for demos

### **Demo Benefits:**

When showing the dashboard, the data feels authentic because:
- **Service names** sound like real microservices
- **Event history** spans realistic timeframes  
- **Status changes** follow believable patterns
- **Performance metrics** are within expected ranges
- **Versions and regions** look like production systems

**Faker.js transforms a simple demo into a convincing production-like experience!** 🎯