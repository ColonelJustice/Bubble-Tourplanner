async function(properties, context) {
    const stopsJson = properties.stops_json;
    const hubLat = properties.hub_lat;
    const hubLng = properties.hub_lng;
    const osrmUrl = properties.osrm_url || 'https://router.project-osrm.org';
    const roundTrip = properties.round_trip !== false;

    try {
        // Parse stops
        const stops = JSON.parse(stopsJson);

        if (!stops || stops.length === 0) {
            return {
                optimized_stops: '[]',
                total_distance: 0,
                total_duration: 0,
                route_geometry: '',
                success: false,
                error_message: 'No stops provided'
            };
        }

        // Build coordinates array
        let coordinates = [];

        // Add hub at start if provided
        if (hubLat && hubLng) {
            coordinates.push(`${hubLng},${hubLat}`);
        }

        // Add all stops
        stops.forEach(stop => {
            coordinates.push(`${stop.lng},${stop.lat}`);
        });

        // Add hub at end for round trip
        if (roundTrip && hubLat && hubLng) {
            coordinates.push(`${hubLng},${hubLat}`);
        }

        const coordString = coordinates.join(';');

        // Call OSRM Trip API for TSP optimization
        const tripUrl = `${osrmUrl}/trip/v1/driving/${coordString}?source=first&destination=last&roundtrip=false&geometries=polyline&overview=full&annotations=true`;

        const response = await context.request({
            uri: tripUrl,
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        const data = JSON.parse(response.body);

        if (data.code !== 'Ok' || !data.trips || !data.trips[0]) {
            return {
                optimized_stops: stopsJson,
                total_distance: 0,
                total_duration: 0,
                route_geometry: '',
                success: false,
                error_message: 'OSRM optimization failed: ' + (data.message || 'Unknown error')
            };
        }

        const trip = data.trips[0];
        const waypoints = data.waypoints;

        // Reorder stops based on OSRM optimization
        // Skip hub waypoints (first and potentially last)
        const hasHub = hubLat && hubLng;
        const stopWaypoints = waypoints.filter((wp, idx) => {
            if (hasHub) {
                if (roundTrip) {
                    return idx > 0 && idx < waypoints.length - 1;
                }
                return idx > 0;
            }
            return true;
        });

        // Create mapping of waypoint indices to stops
        const optimizedStops = [];
        const usedStops = new Set();

        // Sort by trips_index to get optimized order
        stopWaypoints.sort((a, b) => a.waypoint_index - b.waypoint_index);

        stopWaypoints.forEach((wp, seqIndex) => {
            // Find the closest stop to this waypoint that hasn't been used
            let closestStop = null;
            let closestDist = Infinity;

            stops.forEach(stop => {
                if (usedStops.has(stop.id)) return;

                const dist = Math.sqrt(
                    Math.pow(stop.lat - wp.location[1], 2) +
                    Math.pow(stop.lng - wp.location[0], 2)
                );

                if (dist < closestDist) {
                    closestDist = dist;
                    closestStop = stop;
                }
            });

            if (closestStop) {
                usedStops.add(closestStop.id);
                optimizedStops.push({
                    ...closestStop,
                    sequence: seqIndex + 1,
                    estimatedArrival: null // Could be calculated from legs
                });
            }
        });

        // Add any stops that weren't matched (edge case)
        stops.forEach(stop => {
            if (!usedStops.has(stop.id)) {
                optimizedStops.push({
                    ...stop,
                    sequence: optimizedStops.length + 1
                });
            }
        });

        return {
            optimized_stops: JSON.stringify(optimizedStops),
            total_distance: trip.distance,
            total_duration: trip.duration,
            route_geometry: trip.geometry,
            success: true,
            error_message: ''
        };

    } catch (error) {
        return {
            optimized_stops: stopsJson,
            total_distance: 0,
            total_duration: 0,
            route_geometry: '',
            success: false,
            error_message: 'Error: ' + error.message
        };
    }
}
