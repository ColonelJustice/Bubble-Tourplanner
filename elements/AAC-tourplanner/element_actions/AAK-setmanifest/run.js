function(instance, properties, context) {
    const manifestId = properties.manifest_id;
    const manifest = instance.data.manifests.find(m => m.id === manifestId);

    if (!manifest) {
        instance.publishState('last_error', 'Manifest not found');
        context.triggerEvent('error_occurred');
        return;
    }

    instance.data.activeManifestId = manifestId;
    instance.data.stops = manifest.stops || [];
    instance.data.isLocked = manifest.status === 'Completed';

    instance.data.renderManifestList();
    instance.data.renderStopQueue();
    instance.data.renderTimeline();
    instance.data.updateMapMarkers();

    instance.canvas.querySelector('#tp-current-manifest').textContent = manifest.name;

    if (instance.data.isLocked) {
        instance.canvas.querySelector('#tp-lock-banner').classList.add('visible');
    } else {
        instance.canvas.querySelector('#tp-lock-banner').classList.remove('visible');
    }

    instance.publishState('active_manifest_id', manifestId);
    instance.publishState('active_manifest_name', manifest.name);
    instance.publishState('current_stops', JSON.stringify(instance.data.stops));
    instance.publishState('is_locked', instance.data.isLocked);

    if (manifest.driverId) {
        instance.publishState('assigned_driver_id', manifest.driverId);
        instance.publishState('assigned_driver_name', manifest.driver || '');
    }

    context.triggerEvent('manifest_selected');
}
