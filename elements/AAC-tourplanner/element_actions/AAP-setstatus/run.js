function(instance, properties, context) {
    if (instance.data.isLocked) {
        instance.publishState('last_error', 'Cannot update status: Manifest is locked');
        context.triggerEvent('error_occurred');
        return;
    }

    const stopId = properties.stop_id;
    const newStatus = properties.status;

    const stop = instance.data.stops.find(s => s.id === stopId);

    if (!stop) {
        instance.publishState('last_error', 'Stop not found');
        context.triggerEvent('error_occurred');
        return;
    }

    stop.status = newStatus;

    // Update manifest
    const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
    if (manifest) {
        manifest.stops = instance.data.stops;
    }

    instance.data.renderStopQueue();
    instance.data.renderTimeline();
    instance.data.updateMapMarkers();
    instance.data.renderManifestList();

    // Calculate and publish progress
    const completedCount = instance.data.stops.filter(s => s.status === 'completed').length;
    const progress = instance.data.stops.length > 0
        ? Math.round((completedCount / instance.data.stops.length) * 100)
        : 0;

    instance.publishState('current_stops', JSON.stringify(instance.data.stops));
    instance.publishState('completion_progress', progress);
    context.triggerEvent('stop_status_changed');

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
