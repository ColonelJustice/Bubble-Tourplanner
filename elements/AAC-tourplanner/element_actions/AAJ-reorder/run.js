function(instance, properties, context) {
    if (instance.data.isLocked) {
        instance.publishState('last_error', 'Cannot reorder: Manifest is locked');
        context.triggerEvent('error_occurred');
        return;
    }

    const stopId = properties.stop_id;
    const newIndex = parseInt(properties.new_index, 10);

    if (isNaN(newIndex) || newIndex < 0 || newIndex >= instance.data.stops.length) {
        instance.publishState('last_error', 'Invalid index');
        context.triggerEvent('error_occurred');
        return;
    }

    instance.data.reorderStop(stopId, newIndex);
}
