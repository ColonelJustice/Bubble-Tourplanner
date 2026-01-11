async function(properties, context) {
    const city = properties.city;
    const stopsJson = properties.stops_json;
    const includeCosures = properties.include_closures !== false;
    const includeAccidents = properties.include_accidents !== false;
    const includeConstruction = properties.include_construction !== false;

    // Get Gemini API key from shared keys
    const geminiApiKey = context.keys['gemini_api_key'];

    if (!geminiApiKey) {
        return {
            traffic_alerts: '[]',
            summary: '',
            route_impact: '',
            suggested_detours: '[]',
            grounding_sources: '[]',
            success: false,
            error_message: 'Gemini API key not configured. Please add it in plugin settings.'
        };
    }

    if (!city) {
        return {
            traffic_alerts: '[]',
            summary: '',
            route_impact: '',
            suggested_detours: '[]',
            grounding_sources: '[]',
            success: false,
            error_message: 'City/region is required'
        };
    }

    try {
        // Build the query for traffic conditions
        const trafficTypes = [];
        if (includeAccidents) trafficTypes.push('accidents');
        if (includeCosures) trafficTypes.push('road closures');
        if (includeConstruction) trafficTypes.push('construction');

        let prompt = `You are a logistics traffic analyst. Search for and provide current real-time traffic information for ${city}.

Focus on:
${trafficTypes.map(t => `- ${t}`).join('\n')}

For each traffic issue found, provide:
1. Type (accident, closure, construction, congestion)
2. Location (specific street/road/intersection)
3. Description of the issue
4. Severity (low, medium, high)
5. Estimated impact on travel time

`;

        // Add route context if stops provided
        if (stopsJson) {
            try {
                const stops = JSON.parse(stopsJson);
                if (stops.length > 0) {
                    prompt += `\nThe delivery route includes these stops:\n`;
                    stops.forEach((stop, idx) => {
                        prompt += `${idx + 1}. ${stop.address}\n`;
                    });
                    prompt += `\nAnalyze how any traffic issues might affect this specific route and suggest detours if needed.\n`;
                }
            } catch (e) {
                // Ignore parse errors
            }
        }

        prompt += `
Return your response in this exact JSON format:
{
    "alerts": [
        {
            "type": "accident|closure|construction|congestion",
            "location": "specific location",
            "description": "brief description",
            "severity": "low|medium|high",
            "estimatedDelay": "X minutes"
        }
    ],
    "summary": "Overall traffic summary for the area",
    "routeImpact": "How traffic affects the delivery route (if route provided)",
    "suggestedDetours": ["Detour suggestion 1", "Detour suggestion 2"]
}`;

        // Call Gemini API with Google Search grounding
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;

        const response = await context.request({
            uri: geminiUrl,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                tools: [{
                    googleSearchRetrieval: {
                        dynamicRetrievalConfig: {
                            mode: "MODE_DYNAMIC",
                            dynamicThreshold: 0.3
                        }
                    }
                }],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 2048
                }
            })
        });

        const data = JSON.parse(response.body);

        if (data.error) {
            return {
                traffic_alerts: '[]',
                summary: '',
                route_impact: '',
                suggested_detours: '[]',
                grounding_sources: '[]',
                success: false,
                error_message: 'Gemini API error: ' + (data.error.message || 'Unknown error')
            };
        }

        // Extract response text
        let responseText = '';
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const parts = data.candidates[0].content.parts;
            if (parts && parts[0]) {
                responseText = parts[0].text;
            }
        }

        // Extract grounding sources
        let groundingSources = [];
        if (data.candidates && data.candidates[0] && data.candidates[0].groundingMetadata) {
            const metadata = data.candidates[0].groundingMetadata;
            if (metadata.groundingChunks) {
                groundingSources = metadata.groundingChunks
                    .filter(chunk => chunk.web && chunk.web.uri)
                    .map(chunk => ({
                        url: chunk.web.uri,
                        title: chunk.web.title || 'Traffic Source'
                    }));
            }
            if (metadata.webSearchQueries) {
                // Could also include search queries if needed
            }
        }

        // Parse the JSON response from Gemini
        let trafficData = {
            alerts: [],
            summary: '',
            routeImpact: '',
            suggestedDetours: []
        };

        try {
            // Extract JSON from response (may be wrapped in markdown code blocks)
            let jsonStr = responseText;
            const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (jsonMatch) {
                jsonStr = jsonMatch[1];
            }
            trafficData = JSON.parse(jsonStr);
        } catch (e) {
            // If JSON parsing fails, create a simple summary
            trafficData = {
                alerts: [],
                summary: responseText.substring(0, 500),
                routeImpact: '',
                suggestedDetours: []
            };
        }

        return {
            traffic_alerts: JSON.stringify(trafficData.alerts || []),
            summary: trafficData.summary || '',
            route_impact: trafficData.routeImpact || '',
            suggested_detours: JSON.stringify(trafficData.suggestedDetours || []),
            grounding_sources: JSON.stringify(groundingSources),
            success: true,
            error_message: ''
        };

    } catch (error) {
        return {
            traffic_alerts: '[]',
            summary: '',
            route_impact: '',
            suggested_detours: '[]',
            grounding_sources: '[]',
            success: false,
            error_message: 'Error: ' + error.message
        };
    }
}
