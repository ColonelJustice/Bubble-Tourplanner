function(instance, properties, context) {
    const manifestJson = properties.manifest_json;
    const setActive = properties.set_active;

    if (!manifestJson) {
        instance.publishState('last_error', 'No manifest data provided');
        context.triggerEvent('error_occurred');
        return;
    }

    try {
        const manifestData = JSON.parse(manifestJson);

        // Ensure manifest has required fields
        const manifest = {
            id: manifestData.id || 'manifest_' + Date.now(),
            name: manifestData.name || 'Imported Manifest',
            status: manifestData.status || 'Draft',
            stops: (manifestData.stops || []).map(stop => ({
                id: stop.id || 'stop_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                address: stop.address,
                lat: parseFloat(stop.lat),
                lng: parseFloat(stop.lng),
                priority: stop.priority || 'medium',
                notes: stop.notes || '',
                status: stop.status || 'pending'
            })),
            driver: manifestData.driver || null,
            driverId: manifestData.driverId || null,
            createdAt: manifestData.createdAt || new Date().toISOString()
        };

        // Check if manifest already exists
        const existingIndex = instance.data.manifests.findIndex(m => m.id === manifest.id);
        if (existingIndex >= 0) {
            instance.data.manifests[existingIndex] = manifest;
        } else {
            instance.data.manifests.push(manifest);
        }

        // Set as active if requested
        if (setActive) {
            instance.data.activeManifestId = manifest.id;
            instance.data.stops = manifest.stops;
            instance.data.isLocked = manifest.status === 'Completed';

            instance.canvas.querySelector('#tp-current-manifest').textContent = manifest.name;

            if (instance.data.isLocked) {
                instance.canvas.querySelector('#tp-lock-banner').classList.add('visible');
            } else {
                instance.canvas.querySelector('#tp-lock-banner').classList.remove('visible');
            }

            instance.publishState('active_manifest_id', manifest.id);
            instance.publishState('active_manifest_name', manifest.name);
            instance.publishState('current_stops', JSON.stringify(instance.data.stops));
            instance.publishState('is_locked', instance.data.isLocked);
        }

        instance.data.renderManifestList();
        instance.data.renderStopQueue();
        instance.data.renderTimeline();
        instance.data.updateMapMarkers();

        instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));

        if (setActive) {
            context.triggerEvent('manifest_selected');
        }

        if (instance.data.isSandboxMode) {
            localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
        }

    } catch (e) {
        instance.publishState('last_error', 'Failed to parse manifest JSON: ' + e.message);
        context.triggerEvent('error_occurred');
    }
}
