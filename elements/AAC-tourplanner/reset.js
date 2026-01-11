function(instance, context) {
    // Clear map markers
    if (instance.data.markers) {
        instance.data.markers.forEach(marker => marker.setMap(null));
        instance.data.markers = [];
    }

    // Clear route polylines
    if (instance.data.routePolylines) {
        instance.data.routePolylines.forEach(polyline => polyline.setMap(null));
        instance.data.routePolylines = [];
    }

    // Destroy sortable
    if (instance.data.sortable) {
        instance.data.sortable.destroy();
        instance.data.sortable = null;
    }

    // Reset data
    instance.data.stops = [];
    instance.data.manifests = [];
    instance.data.activeManifestId = null;
    instance.data.isLocked = false;
    instance.data.aiReasoning = [];
    instance.data.groundingSources = [];

    // Reset states
    instance.publishState('current_stops', '[]');
    instance.publishState('optimized_route', '{}');
    instance.publishState('all_manifests', '[]');
    instance.publishState('active_manifest_id', '');
    instance.publishState('active_manifest_name', '');
    instance.publishState('traffic_alerts', '[]');
    instance.publishState('completion_progress', 0);
    instance.publishState('is_locked', false);
    instance.publishState('grounding_sources', '[]');
    instance.publishState('total_distance', 0);
    instance.publishState('total_duration', 0);
    instance.publishState('selected_stop_id', '');
    instance.publishState('assigned_driver_id', '');
    instance.publishState('assigned_driver_name', '');
    instance.publishState('last_error', '');
    instance.publishState('ai_reasoning', '[]');
}
