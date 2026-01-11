function(instance, properties, context) {
    const driverId = properties.driver_id;
    const driverName = properties.driver_name;
    const manifestId = properties.manifest_id || instance.data.activeManifestId;

    if (!manifestId) {
        instance.publishState('last_error', 'No manifest selected');
        context.triggerEvent('error_occurred');
        return;
    }

    const manifest = instance.data.manifests.find(m => m.id === manifestId);

    if (!manifest) {
        instance.publishState('last_error', 'Manifest not found');
        context.triggerEvent('error_occurred');
        return;
    }

    if (manifest.status === 'Completed') {
        instance.publishState('last_error', 'Cannot assign driver: Manifest is completed');
        context.triggerEvent('error_occurred');
        return;
    }

    manifest.driverId = driverId;
    manifest.driver = driverName;

    // Update driver select dropdown if this is the active manifest
    if (manifestId === instance.data.activeManifestId) {
        const select = instance.canvas.querySelector('#tp-driver-select');
        if (select) {
            select.value = driverId;
        }
    }

    instance.data.renderManifestList();

    instance.publishState('assigned_driver_id', driverId);
    instance.publishState('assigned_driver_name', driverName);
    instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
    context.triggerEvent('driver_assigned');

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
