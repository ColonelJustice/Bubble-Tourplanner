async function(properties, context) {
    const address = properties.address;
    const useGoogle = properties.use_google;

    if (!address) {
        return {
            latitude: 0,
            longitude: 0,
            formatted_address: '',
            success: false,
            error_message: 'Address is required'
        };
    }

    try {
        if (useGoogle) {
            // Use Google Maps Geocoding API
            const googleApiKey = context.keys['google_maps_api_key'];

            if (!googleApiKey) {
                return {
                    latitude: 0,
                    longitude: 0,
                    formatted_address: '',
                    success: false,
                    error_message: 'Google Maps API key not configured'
                };
            }

            const googleUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${googleApiKey}`;

            const response = await context.request({
                uri: googleUrl,
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });

            const data = JSON.parse(response.body);

            if (data.status !== 'OK' || !data.results || data.results.length === 0) {
                return {
                    latitude: 0,
                    longitude: 0,
                    formatted_address: '',
                    success: false,
                    error_message: 'Google geocoding failed: ' + (data.status || 'No results')
                };
            }

            const result = data.results[0];
            return {
                latitude: result.geometry.location.lat,
                longitude: result.geometry.location.lng,
                formatted_address: result.formatted_address,
                success: true,
                error_message: ''
            };

        } else {
            // Use OpenStreetMap Nominatim (free, no API key required)
            const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;

            const response = await context.request({
                uri: nominatimUrl,
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'TourPlannerPro/1.0 (Bubble Plugin)'
                }
            });

            const data = JSON.parse(response.body);

            if (!data || data.length === 0) {
                return {
                    latitude: 0,
                    longitude: 0,
                    formatted_address: '',
                    success: false,
                    error_message: 'Address not found'
                };
            }

            const result = data[0];
            return {
                latitude: parseFloat(result.lat),
                longitude: parseFloat(result.lon),
                formatted_address: result.display_name,
                success: true,
                error_message: ''
            };
        }

    } catch (error) {
        return {
            latitude: 0,
            longitude: 0,
            formatted_address: '',
            success: false,
            error_message: 'Geocoding error: ' + error.message
        };
    }
}
