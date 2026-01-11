function(instance, properties, context) {
    if (instance.data.isLocked) {
        instance.publishState('last_error', 'Cannot clear route: Manifest is locked');
        context.triggerEvent('error_occurred');
        return;
    }

    if (!properties.confirm) {
        instance.publishState('last_error', 'Clear not confirmed');
        return;
    }

    instance.data.stops = [];

    // Update manifest
    const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
    if (manifest) {
        manifest.stops = [];
    }

    // Clear route polylines
    instance.data.routePolylines.forEach(p => p.setMap(null));
    instance.data.routePolylines = [];

    instance.data.renderStopQueue();
    instance.data.renderTimeline();
    instance.data.updateMapMarkers();
    instance.data.renderManifestList();

    // Reset stats
    instance.canvas.querySelector('#tp-stat-distance').textContent = '0';
    instance.canvas.querySelector('#tp-stat-duration').textContent = '0';

    instance.publishState('current_stops', '[]');
    instance.publishState('total_distance', 0);
    instance.publishState('total_duration', 0);
    instance.publishState('completion_progress', 0);

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
