function(instance, properties, context) {
    // Update colors if changed
    if (properties.primary_color) {
        instance.data.colors.primary = properties.primary_color;
    }
    if (properties.success_color) {
        instance.data.colors.success = properties.success_color;
    }
    if (properties.destructive_color) {
        instance.data.colors.destructive = properties.destructive_color;
    }

    // Update hub location
    if (properties.hub_lat !== undefined && properties.hub_lng !== undefined) {
        instance.data.hubLat = properties.hub_lat;
        instance.data.hubLng = properties.hub_lng;
        instance.data.hubAddress = properties.hub_address || 'Hub';

        // Update map center if map exists
        if (instance.data.map && properties.hub_lat && properties.hub_lng) {
            instance.data.map.setCenter({
                lat: properties.hub_lat,
                lng: properties.hub_lng
            });
            instance.data.updateMapMarkers();
        }
    }

    // Update OSRM URL
    if (properties.osrm_url) {
        instance.data.osrmUrl = properties.osrm_url;
    }

    // Initialize Google Maps if API key provided
    if (properties.bubble && properties.bubble.google_maps_api_key && !instance.data.map) {
        const lat = properties.hub_lat || 51.5074;
        const lng = properties.hub_lng || -0.1278;
        const zoom = properties.default_zoom || 12;
        instance.data.initMap(properties.bubble.google_maps_api_key, lat, lng, zoom);
    }

    // Also check for direct API key (from shared keys)
    if (context.keys && context.keys.google_maps_api_key && !instance.data.map) {
        const lat = properties.hub_lat || 51.5074;
        const lng = properties.hub_lng || -0.1278;
        const zoom = properties.default_zoom || 12;
        instance.data.initMap(context.keys.google_maps_api_key, lat, lng, zoom);
    }

    // Update sandbox mode
    if (properties.sandbox_mode !== undefined) {
        instance.data.isSandboxMode = properties.sandbox_mode;
        if (properties.sandbox_mode) {
            instance.data.loadSandboxData();
        }
    }

    // Update read-only mode
    if (properties.read_only !== undefined) {
        instance.data.isLocked = properties.read_only;
        const lockBanner = instance.canvas.querySelector('#tp-lock-banner');
        if (lockBanner) {
            if (properties.read_only) {
                lockBanner.classList.add('visible');
            } else {
                lockBanner.classList.remove('visible');
            }
        }
        instance.publishState('is_locked', properties.read_only);
    }

    // Update sidebar visibility
    if (properties.show_sidebar !== undefined) {
        const sidebar = instance.canvas.querySelector('#tp-sidebar');
        if (sidebar) {
            sidebar.style.display = properties.show_sidebar ? 'flex' : 'none';
        }
    }

    // Update timeline visibility
    if (properties.show_timeline !== undefined) {
        const timeline = instance.canvas.querySelector('#tp-timeline');
        if (timeline) {
            timeline.style.display = properties.show_timeline ? 'flex' : 'none';
        }
    }

    // Update traffic layer visibility
    if (properties.show_traffic !== undefined && instance.data.trafficLayer) {
        if (properties.show_traffic && instance.data.map) {
            // Traffic layer is enabled by default but only shown when panel is open
        } else {
            instance.data.trafficLayer.setMap(null);
        }
    }

    // Load initial stops
    if (properties.initial_stops && properties.initial_stops !== instance.data.lastInitialStops) {
        instance.data.lastInitialStops = properties.initial_stops;
        try {
            const stops = JSON.parse(properties.initial_stops);
            if (Array.isArray(stops) && stops.length > 0) {
                instance.data.stops = stops.map(stop => ({
                    id: stop.id || 'stop_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    address: stop.address,
                    lat: parseFloat(stop.lat),
                    lng: parseFloat(stop.lng),
                    priority: stop.priority || 'medium',
                    notes: stop.notes || '',
                    status: stop.status || 'pending'
                }));

                instance.data.renderStopQueue();
                instance.data.renderTimeline();
                instance.data.updateMapMarkers();
                instance.publishState('current_stops', JSON.stringify(instance.data.stops));
            }
        } catch (e) {
            console.error('Failed to parse initial stops:', e);
        }
    }

    // Load initial manifests
    if (properties.initial_manifests && properties.initial_manifests !== instance.data.lastInitialManifests) {
        instance.data.lastInitialManifests = properties.initial_manifests;
        try {
            const manifests = JSON.parse(properties.initial_manifests);
            if (Array.isArray(manifests)) {
                instance.data.manifests = manifests.map(m => ({
                    id: m.id || 'manifest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    name: m.name,
                    status: m.status || 'Draft',
                    stops: m.stops || [],
                    driver: m.driver || null,
                    driverId: m.driverId || null,
                    createdAt: m.createdAt || new Date().toISOString()
                }));

                instance.data.renderManifestList();
                instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
            }
        } catch (e) {
            console.error('Failed to parse initial manifests:', e);
        }
    }

    // Load drivers list
    if (properties.drivers_list && properties.drivers_list !== instance.data.lastDriversList) {
        instance.data.lastDriversList = properties.drivers_list;
        try {
            const drivers = JSON.parse(properties.drivers_list);
            if (Array.isArray(drivers)) {
                instance.data.drivers = drivers;

                // Update driver select dropdown
                const select = instance.canvas.querySelector('#tp-driver-select');
                if (select) {
                    select.innerHTML = '<option value="">Assign Driver...</option>';
                    drivers.forEach(driver => {
                        const option = document.createElement('option');
                        option.value = driver.id;
                        option.textContent = driver.name + (driver.vehicle ? ` (${driver.vehicle})` : '');
                        select.appendChild(option);
                    });
                }
            }
        } catch (e) {
            console.error('Failed to parse drivers list:', e);
        }
    }

    // Update traffic city
    if (properties.traffic_city) {
        instance.data.trafficCity = properties.traffic_city;
    }

    // Update default zoom
    if (properties.default_zoom && instance.data.map) {
        instance.data.map.setZoom(properties.default_zoom);
    }
}
