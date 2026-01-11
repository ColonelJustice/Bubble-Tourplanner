function(instance, properties, context) {
    if (instance.data.isLocked) {
        instance.publishState('last_error', 'Cannot remove stop: Manifest is locked');
        context.triggerEvent('error_occurred');
        return;
    }

    const stopId = properties.stop_id;
    const stopIndex = instance.data.stops.findIndex(s => s.id === stopId);

    if (stopIndex === -1) {
        instance.publishState('last_error', 'Stop not found');
        context.triggerEvent('error_occurred');
        return;
    }

    instance.data.stops.splice(stopIndex, 1);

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
    context.triggerEvent('stop_removed');

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
