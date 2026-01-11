# Tour Planner Pro - Bubble.io Plugin

AI-Powered Tour Planner for logistics operations. Features route optimization, live traffic intelligence via Gemini AI, interactive Google Maps visualization, D3 timeline sequences, manifest management, and industrial control center UI.

## Features

### Core Functional Features

- **AI-Powered Route Optimization**: Sequences delivery waypoints to minimize duration and distance while respecting hub start/end constraints and stop priorities using OSRM.

- **Live Traffic Intelligence**: Uses Gemini AI with Google Search grounding to identify real-time accidents, closures, and disruptions in specific cities, automatically suggesting detours.

- **Multi-Modal Visualization**:
  - **Interactive Map**: Google Maps-based view showing geocoded markers, OSRM-powered route paths, and live traffic layer
  - **D3 Timeline**: Industrial-style SVG sequence visualization providing clear vertical logic of arrivals and AI reasoning for each stop
  - **Manifest Registry**: Persistent sidebar to manage multiple logistics manifests with search, filtering by status (Draft/Active/Completed), and progress tracking

- **Operational Queue Management**:
  - **Drag-and-Drop Reordering**: Manually override sequences before sealing the manifest
  - **Personnel Assignment**: Specialized combo-box for assigning drivers from your database
  - **Stop Lifecycle**: Track completion status with real-time progress percentages

### Data & Technical Capabilities

- **Grounding Transparency**: Extracted URLs from Google Search grounding displayed as "Grounding Sources" for driver access to traffic reports

- **Intelligent Geocoding**: Integrated address lookup via OpenStreetMap Nominatim or Google Maps Geocoding API

- **Dual-Environment Sync**:
  - **Sandbox Mode**: Local storage for offline manifest drafting
  - **Live Sync**: Full integration with Bubble.io backend for team-wide data persistence

- **Security Protocols**: "Operational Lock" (Read-Only Mode) prevents modifications to completed manifests

## Installation

1. Install the plugin from the Bubble.io Plugin Marketplace
2. Add your API keys in the plugin settings:
   - **Google Maps API Key**: Required for map visualization
   - **Gemini API Key**: Required for AI-powered traffic intelligence

## Configuration

### Plugin Settings (Shared Keys)

| Key | Description |
|-----|-------------|
| `google_maps_api_key` | Your Google Maps JavaScript API key |
| `gemini_api_key` | Your Google Gemini API key for traffic intelligence |

### Element Properties

| Property | Type | Description |
|----------|------|-------------|
| `hub_address` | Text | The starting/ending address for routes |
| `hub_lat` | Number | Hub latitude coordinate |
| `hub_lng` | Number | Hub longitude coordinate |
| `initial_stops` | Text (JSON) | Pre-populate stops from your database |
| `initial_manifests` | Text (JSON) | Pre-populate manifests from your database |
| `drivers_list` | Text (JSON) | List of available drivers |
| `default_zoom` | Number | Default map zoom level (default: 12) |
| `show_sidebar` | Boolean | Show/hide manifest sidebar |
| `show_timeline` | Boolean | Show/hide D3 timeline |
| `sandbox_mode` | Boolean | Enable local storage mode |
| `read_only` | Boolean | Lock all modifications |
| `primary_color` | Color | Primary UI color (default: #2c3dfe) |
| `success_color` | Color | Success/completed color (default: #BBFE2A) |
| `destructive_color` | Color | Warning/delete color (default: #D57201) |
| `show_traffic` | Boolean | Show Google Maps traffic layer |
| `traffic_city` | Text | Default city for traffic intelligence |
| `osrm_url` | Text | Custom OSRM server URL |

### Element States (Exposed to Bubble)

| State | Type | Description |
|-------|------|-------------|
| `current_stops` | Text (JSON) | Current stops in the active manifest |
| `optimized_route` | Text (JSON) | Route optimization result with geometry |
| `all_manifests` | Text (JSON) | All manifests data |
| `active_manifest_id` | Text | Currently selected manifest ID |
| `active_manifest_name` | Text | Currently selected manifest name |
| `traffic_alerts` | Text (JSON) | Active traffic alerts |
| `completion_progress` | Number | Percentage of stops completed |
| `is_locked` | Boolean | Whether current manifest is locked |
| `grounding_sources` | Text (JSON) | URLs from traffic search grounding |
| `total_distance` | Number | Total route distance in km |
| `total_duration` | Number | Total route duration in minutes |
| `selected_stop_id` | Text | Currently selected stop ID |
| `assigned_driver_id` | Text | Assigned driver's ID |
| `assigned_driver_name` | Text | Assigned driver's name |
| `last_error` | Text | Last error message |
| `ai_reasoning` | Text (JSON) | AI reasoning for route optimization |

## Element Actions

### Route Management

- **Optimize Route**: Trigger AI-powered route optimization
- **Add Stop**: Add a new delivery stop
- **Remove Stop**: Remove a stop by ID
- **Reorder Stop**: Change stop sequence position
- **Set Stop Status**: Update stop status (pending/in-progress/completed)
- **Clear Route**: Remove all stops from current manifest

### Manifest Management

- **Set Active Manifest**: Switch to a different manifest
- **Lock/Unlock Manifest**: Complete or reopen a manifest
- **Load Manifest Data**: Import manifest from JSON
- **Sync with Bubble**: Push/pull data to Bubble database

### Personnel & Traffic

- **Assign Driver**: Assign a driver to the manifest
- **Geocode Address**: Convert address to coordinates
- **Get Traffic Intelligence**: Fetch AI-powered traffic analysis

## Server-Side Actions

### Optimize Route (Server)
Call OSRM API server-side for route optimization.

**Inputs:**
- `stops_json`: JSON array of stops
- `hub_lat`, `hub_lng`: Hub coordinates
- `osrm_url`: OSRM server URL
- `round_trip`: Return to hub

**Returns:**
- `optimized_stops`: Reordered stops JSON
- `total_distance`: Distance in meters
- `total_duration`: Duration in seconds
- `route_geometry`: Encoded polyline
- `success`: Boolean
- `error_message`: Error details

### Get Traffic Intelligence (Gemini)
Query Gemini AI with Google Search for real-time traffic data.

**Inputs:**
- `city`: City/region to check
- `stops_json`: Route stops for impact analysis
- `include_closures`, `include_accidents`, `include_construction`: Filter options

**Returns:**
- `traffic_alerts`: JSON array of alerts
- `summary`: Overall traffic summary
- `route_impact`: Impact on current route
- `suggested_detours`: Alternative route suggestions
- `grounding_sources`: Source URLs from Google Search
- `success`, `error_message`

### Geocode Address (Server)
Convert address to coordinates using Nominatim or Google Maps.

**Inputs:**
- `address`: Address to geocode
- `use_google`: Use Google Maps API (vs free Nominatim)

**Returns:**
- `latitude`, `longitude`: Coordinates
- `formatted_address`: Standardized address
- `success`, `error_message`

## Events

| Event | Triggered When |
|-------|---------------|
| `route_optimized` | Route optimization completes |
| `stop_added` | New stop is added |
| `stop_removed` | Stop is removed |
| `stop_reordered` | Stop sequence changes |
| `manifest_selected` | Different manifest is selected |
| `manifest_locked` | Manifest lock status changes |
| `driver_assigned` | Driver is assigned |
| `stop_status_changed` | Stop status updates |
| `traffic_alert` | Traffic intelligence requested |
| `geocoding_complete` | Address geocoding completes |
| `data_synced` | Data sync with Bubble |
| `error_occurred` | An error occurs |
| `stop_clicked` | Stop item clicked in queue |
| `marker_clicked` | Map marker clicked |

## JSON Data Formats

### Stop Object
```json
{
  "id": "stop_123",
  "address": "123 Main St, City",
  "lat": 51.5074,
  "lng": -0.1278,
  "priority": "high|medium|low",
  "notes": "Delivery instructions",
  "status": "pending|in-progress|completed"
}
```

### Manifest Object
```json
{
  "id": "manifest_123",
  "name": "Morning Route",
  "status": "Draft|Active|Completed",
  "stops": [...],
  "driver": "John Doe",
  "driverId": "driver_123",
  "createdAt": "2024-01-15T09:00:00Z"
}
```

### Driver Object
```json
{
  "id": "driver_123",
  "name": "John Doe",
  "vehicle": "Van #42"
}
```

## Design System

The plugin uses an industrial "Control Center" design language:

- **Primary Blue**: #2c3dfe
- **Success Lime**: #BBFE2A
- **Destructive Orange**: #D57201
- **Background**: #0a0a0f
- **Surface**: #12121a
- **Border**: #2a2a3a

**Typography:**
- **Inter**: UI text and labels
- **JetBrains Mono**: Technical data and numbers

## Requirements

- Bubble.io account with plugin capability
- Google Maps JavaScript API key (for maps)
- Google Gemini API key (for traffic intelligence)
- Modern browser with ES6+ support

## License

This plugin is designed for use within Bubble.io applications.

## Support

For issues and feature requests, please use the GitHub Issues page.
