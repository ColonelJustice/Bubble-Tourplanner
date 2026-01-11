function(instance, properties) {
    // Editor preview for Tour Planner Pro
    const colors = {
        primary: properties.primary_color || '#2c3dfe',
        success: properties.success_color || '#BBFE2A',
        destructive: properties.destructive_color || '#D57201',
        background: '#0a0a0f',
        surface: '#12121a',
        border: '#2a2a3a',
        text: '#ffffff',
        textMuted: '#8888aa'
    };

    instance.canvas.innerHTML = `
        <div style="
            display: flex;
            width: 100%;
            height: 100%;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: ${colors.background};
            color: ${colors.text};
            border-radius: 8px;
            border: 1px solid ${colors.border};
            overflow: hidden;
        ">
            <!-- Sidebar Preview -->
            <div style="
                width: 200px;
                background: ${colors.surface};
                border-right: 1px solid ${colors.border};
                padding: 16px;
                display: ${properties.show_sidebar !== false ? 'block' : 'none'};
            ">
                <div style="
                    font-size: 9px;
                    font-weight: 600;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                    color: ${colors.textMuted};
                    margin-bottom: 12px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                ">
                    <span style="width: 6px; height: 6px; background: ${colors.primary}; border-radius: 2px;"></span>
                    Manifest Registry
                </div>

                <!-- Sample Manifests -->
                <div style="
                    background: ${colors.primary}11;
                    border: 1px solid ${colors.primary};
                    border-radius: 6px;
                    padding: 10px;
                    margin-bottom: 8px;
                ">
                    <div style="font-size: 11px; font-weight: 600; margin-bottom: 4px;">Morning Route</div>
                    <div style="display: flex; gap: 8px; font-size: 9px; color: ${colors.textMuted};">
                        <span style="background: ${colors.inProgress}22; color: #f59e0b; padding: 2px 6px; border-radius: 3px; font-weight: 600;">ACTIVE</span>
                        <span>5 stops</span>
                    </div>
                    <div style="background: ${colors.border}; height: 3px; border-radius: 2px; margin-top: 8px;">
                        <div style="background: linear-gradient(90deg, ${colors.primary}, ${colors.success}); width: 60%; height: 100%; border-radius: 2px;"></div>
                    </div>
                </div>

                <div style="
                    background: ${colors.surface};
                    border: 1px solid ${colors.border};
                    border-radius: 6px;
                    padding: 10px;
                ">
                    <div style="font-size: 11px; font-weight: 600; margin-bottom: 4px;">Afternoon Route</div>
                    <div style="font-size: 9px; color: ${colors.textMuted};">
                        <span style="background: ${colors.pending}22; color: ${colors.pending}; padding: 2px 6px; border-radius: 3px; font-weight: 600;">DRAFT</span>
                    </div>
                </div>
            </div>

            <!-- Main Content Preview -->
            <div style="flex: 1; display: flex; flex-direction: column; overflow: hidden;">
                <!-- Toolbar -->
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 16px;
                    background: ${colors.surface};
                    border-bottom: 1px solid ${colors.border};
                ">
                    <span style="font-size: 13px; font-weight: 700; flex: 1;">Tour Planner Pro</span>
                    <div style="display: flex; gap: 12px;">
                        <div style="text-align: center;">
                            <div style="font-size: 14px; font-weight: 700; font-family: 'JetBrains Mono', monospace; color: ${colors.success};">24.5</div>
                            <div style="font-size: 8px; color: ${colors.textMuted}; text-transform: uppercase;">KM</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 14px; font-weight: 700; font-family: 'JetBrains Mono', monospace; color: ${colors.success};">45</div>
                            <div style="font-size: 8px; color: ${colors.textMuted}; text-transform: uppercase;">MIN</div>
                        </div>
                    </div>
                    <button style="
                        background: ${colors.success};
                        color: ${colors.background};
                        border: none;
                        padding: 6px 12px;
                        border-radius: 4px;
                        font-size: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">&#9889; Optimize</button>
                </div>

                <!-- Map Preview -->
                <div style="flex: 1; position: relative; background: #1a1a24; display: flex; align-items: center; justify-content: center;">
                    <div style="text-align: center; opacity: 0.5;">
                        <div style="font-size: 32px; margin-bottom: 8px;">&#128506;</div>
                        <div style="font-size: 11px; color: ${colors.textMuted};">Google Maps Integration</div>
                        <div style="font-size: 9px; color: ${colors.textMuted}; margin-top: 4px;">Configure API key in plugin settings</div>
                    </div>

                    <!-- Map Legend -->
                    <div style="
                        position: absolute;
                        top: 10px;
                        left: 10px;
                        background: ${colors.surface}ee;
                        border-radius: 6px;
                        padding: 10px;
                        border: 1px solid ${colors.border};
                    ">
                        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px; font-size: 9px;">
                            <span style="width: 10px; height: 10px; background: ${colors.success}; border-radius: 50%;"></span>
                            Hub
                        </div>
                        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px; font-size: 9px;">
                            <span style="width: 10px; height: 10px; background: ${colors.primary}; border-radius: 50%;"></span>
                            Pending
                        </div>
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 9px;">
                            <span style="width: 10px; height: 10px; background: #22c55e; border-radius: 50%;"></span>
                            Completed
                        </div>
                    </div>
                </div>
            </div>

            <!-- Queue Preview -->
            <div style="
                width: 180px;
                background: ${colors.surface};
                border-left: 1px solid ${colors.border};
                padding: 12px;
            ">
                <div style="
                    font-size: 9px;
                    font-weight: 600;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                    color: ${colors.textMuted};
                    margin-bottom: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    Delivery Queue
                    <span style="background: ${colors.primary}; color: white; padding: 2px 6px; border-radius: 8px; font-size: 9px;">5</span>
                </div>

                <!-- Sample Stops -->
                <div style="
                    background: ${colors.background};
                    border: 1px solid ${colors.border};
                    border-radius: 6px;
                    padding: 8px;
                    margin-bottom: 6px;
                    position: relative;
                ">
                    <div style="
                        position: absolute;
                        left: -6px;
                        top: 50%;
                        transform: translateY(-50%);
                        width: 16px;
                        height: 16px;
                        background: ${colors.primary};
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 8px;
                        font-weight: 700;
                        color: white;
                    ">1</div>
                    <div style="margin-left: 12px;">
                        <div style="font-size: 9px; font-weight: 600; margin-bottom: 2px;">123 Main St</div>
                        <div style="display: flex; align-items: center; gap: 4px; font-size: 8px; color: ${colors.textMuted};">
                            <span style="width: 6px; height: 6px; background: ${colors.pending}; border-radius: 50%;"></span>
                            pending
                        </div>
                    </div>
                </div>

                <div style="
                    background: ${colors.background};
                    border: 1px solid ${colors.border};
                    border-radius: 6px;
                    padding: 8px;
                    position: relative;
                ">
                    <div style="
                        position: absolute;
                        left: -6px;
                        top: 50%;
                        transform: translateY(-50%);
                        width: 16px;
                        height: 16px;
                        background: ${colors.primary};
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 8px;
                        font-weight: 700;
                        color: white;
                    ">2</div>
                    <div style="margin-left: 12px;">
                        <div style="font-size: 9px; font-weight: 600; margin-bottom: 2px;">456 Oak Ave</div>
                        <div style="display: flex; align-items: center; gap: 4px; font-size: 8px; color: ${colors.textMuted};">
                            <span style="width: 6px; height: 6px; background: #22c55e; border-radius: 50%;"></span>
                            completed
                        </div>
                    </div>
                </div>
            </div>

            <!-- Timeline Preview -->
            <div style="
                width: 120px;
                background: ${colors.surface};
                border-left: 1px solid ${colors.border};
                padding: 12px;
                display: ${properties.show_timeline !== false ? 'block' : 'none'};
            ">
                <div style="
                    font-size: 9px;
                    font-weight: 600;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                    color: ${colors.textMuted};
                    margin-bottom: 16px;
                ">Timeline</div>

                <!-- D3 Timeline Preview -->
                <svg width="100" height="180" style="display: block;">
                    <line x1="20" y1="10" x2="20" y2="160" stroke="${colors.border}" stroke-width="2" stroke-dasharray="4,4"/>

                    <circle cx="20" cy="20" r="8" fill="${colors.success}" stroke="white" stroke-width="2"/>
                    <text x="35" y="24" fill="${colors.text}" font-size="8" font-weight="600">HUB</text>

                    <circle cx="20" cy="60" r="8" fill="#22c55e" stroke="white" stroke-width="2"/>
                    <text x="35" y="56" fill="${colors.text}" font-size="7">Stop 1</text>
                    <text x="35" y="66" fill="${colors.textMuted}" font-size="6">DONE</text>

                    <circle cx="20" cy="100" r="8" fill="${colors.inProgress}" stroke="white" stroke-width="2"/>
                    <text x="35" y="96" fill="${colors.text}" font-size="7">Stop 2</text>
                    <text x="35" y="106" fill="${colors.textMuted}" font-size="6">IN PROGRESS</text>

                    <circle cx="20" cy="140" r="8" fill="${colors.pending}" stroke="white" stroke-width="2"/>
                    <text x="35" y="136" fill="${colors.text}" font-size="7">Stop 3</text>
                    <text x="35" y="146" fill="${colors.textMuted}" font-size="6">PENDING</text>
                </svg>
            </div>
        </div>
    `;
}
