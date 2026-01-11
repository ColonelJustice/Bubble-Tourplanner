function(instance, properties, context) {
    // Trigger the optimize button click programmatically
    const optimizeBtn = instance.canvas.querySelector('#tp-optimize-btn');
    if (optimizeBtn) {
        // Store options for the optimization
        instance.data.optimizeOptions = {
            considerTraffic: properties.consider_traffic,
            respectPriorities: properties.respect_priorities
        };

        // If respecting priorities, sort high priority stops first before optimization
        if (properties.respect_priorities && instance.data.stops.length > 0) {
            const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
            instance.data.stops.sort((a, b) => {
                return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
            });
        }

        optimizeBtn.click();
    }
}
