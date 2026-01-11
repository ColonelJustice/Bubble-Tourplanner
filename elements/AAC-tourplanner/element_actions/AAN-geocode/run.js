async function(instance, properties, context) {
    const address = properties.address;

    if (!address) {
        instance.publishState('last_error', 'No address provided');
        context.triggerEvent('error_occurred');
        return;
    }

    const geocoded = await instance.data.geocodeAddress(address);

    if (geocoded) {
        // Store the geocoded result in a temporary state
        instance.data.lastGeocodedResult = geocoded;

        // Trigger the geocoding complete event
        context.triggerEvent('geocoding_complete');
    } else {
        instance.publishState('last_error', 'Failed to geocode address');
        context.triggerEvent('error_occurred');
    }
}
