async function(instance, properties, context) {
    if (instance.data.isLocked) {
        instance.publishState('last_error', 'Cannot add stop: Manifest is locked');
        context.triggerEvent('error_occurred');
        return;
    }

    if (!instance.data.activeManifestId) {
        instance.publishState('last_error', 'Cannot add stop: No active manifest');
        context.triggerEvent('error_occurred');
        return;
    }

    let lat = properties.latitude;
    let lng = properties.longitude;
    let address = properties.address;

    // If no coordinates provided, geocode the address
    if (!lat || !lng) {
        const geocoded = await instance.data.geocodeAddress(address);
        if (geocoded) {
            lat = geocoded.lat;
            lng = geocoded.lng;
            address = geocoded.displayName || address;
        } else {
            instance.publishState('last_error', 'Failed to geocode address');
            context.triggerEvent('error_occurred');
            return;
        }
    }

    const newStop = {
        id: properties.stop_id || 'stop_' + Date.now(),
        address: address,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        priority: properties.priority || 'medium',
        notes: properties.notes || '',
        status: 'pending'
    };

    instance.data.stops.push(newStop);

    // Update manifest
    const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
    if (manifest) {
        manifest.stops = instance.data.stops;
    }

    instance.data.renderStopQueue();
    instance.data.renderTimeline();
    instance.data.updateMapMarkers();
    instance.data.renderManifestList();

    instance.publishState('current_stops', JSON.stringify(instance.data.stops));
    context.triggerEvent('stop_added');
    context.triggerEvent('geocoding_complete');

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
