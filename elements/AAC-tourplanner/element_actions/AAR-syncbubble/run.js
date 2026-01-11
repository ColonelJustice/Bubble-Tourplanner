function(instance, properties, context) {
    const direction = properties.direction;

    if (direction === 'push') {
        // Push local data to Bubble
        // This exports all data as JSON that can be saved to Bubble's database

        const exportData = {
            manifests: instance.data.manifests,
            activeManifestId: instance.data.activeManifestId,
            timestamp: new Date().toISOString()
        };

        instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
        instance.publishState('current_stops', JSON.stringify(instance.data.stops));

        // Trigger sync event so Bubble workflow can save to database
        context.triggerEvent('data_synced');

    } else if (direction === 'pull') {
        // Pull data from Bubble - this is handled via the properties
        // The Bubble workflow should update the initial_manifests and initial_stops properties

        // For now, trigger an event that tells Bubble to load data
        context.triggerEvent('data_synced');
    }
}
