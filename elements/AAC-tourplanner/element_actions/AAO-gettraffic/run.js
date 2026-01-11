async function(instance, properties, context) {
    const city = properties.city || instance.data.trafficCity;

    if (!city) {
        instance.publishState('last_error', 'No city specified for traffic intelligence');
        context.triggerEvent('error_occurred');
        return;
    }

    // Show traffic panel
    const panel = instance.canvas.querySelector('#tp-traffic-panel');
    panel.classList.add('visible');

    const content = instance.canvas.querySelector('#tp-traffic-content');
    content.innerHTML = `
        <div style="text-align: center; padding: 20px;">
            <div style="font-size: 24px; margin-bottom: 8px;">&#8987;</div>
            <div style="font-size: 12px; color: ${instance.data.colors.textMuted};">Fetching traffic intelligence for ${city}...</div>
        </div>
    `;

    // Show traffic layer on map
    if (instance.data.trafficLayer && instance.data.map) {
        instance.data.trafficLayer.setMap(instance.data.map);
    }

    // Note: In production, this would call the Gemini API server-side action
    // For now, we'll trigger an event that Bubble workflows can handle
    instance.data.pendingTrafficRequest = {
        city: city,
        includeRouteImpacts: properties.include_route_impacts,
        stops: instance.data.stops
    };

    // Trigger event for Bubble to handle the API call
    context.triggerEvent('traffic_alert');

    // Display placeholder message
    setTimeout(() => {
        content.innerHTML = `
            <div class="tp-traffic-alert">
                <div class="tp-traffic-alert-text">
                    <strong>Traffic Intelligence:</strong> Use the server-side "Get Traffic Intelligence" action with your Gemini API key to fetch real-time traffic data for ${city}.
                </div>
            </div>
            <div style="font-size: 11px; color: ${instance.data.colors.textMuted}; margin-top: 12px;">
                Configure the Gemini API key in plugin settings to enable AI-powered traffic analysis with Google Search grounding.
            </div>
        `;
    }, 1000);
}
