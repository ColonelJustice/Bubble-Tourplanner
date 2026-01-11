function(instance, context) {
    // Tour Planner Pro - Industrial Logistics Control Center
    // Version 1.0.0

    // ============================================
    // CONFIGURATION & STATE
    // ============================================
    instance.data = {
        map: null,
        markers: [],
        routePolylines: [],
        trafficLayer: null,
        stops: [],
        manifests: [],
        activeManifestId: null,
        drivers: [],
        sortable: null,
        isLocked: false,
        isSandboxMode: false,
        colors: {
            primary: '#2c3dfe',
            success: '#BBFE2A',
            destructive: '#D57201',
            background: '#0a0a0f',
            surface: '#12121a',
            surfaceLight: '#1a1a24',
            border: '#2a2a3a',
            text: '#ffffff',
            textMuted: '#8888aa',
            pending: '#6366f1',
            inProgress: '#f59e0b',
            completed: '#22c55e'
        },
        aiReasoning: [],
        groundingSources: []
    };

    // ============================================
    // CSS STYLES - Industrial UI
    // ============================================
    const styles = `
        .tp-container {
            display: flex;
            width: 100%;
            height: 100%;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: ${instance.data.colors.background};
            color: ${instance.data.colors.text};
            overflow: hidden;
            border-radius: 8px;
            border: 1px solid ${instance.data.colors.border};
        }

        .tp-container * {
            box-sizing: border-box;
        }

        /* Sidebar - Manifest Registry */
        .tp-sidebar {
            width: 320px;
            min-width: 320px;
            background: ${instance.data.colors.surface};
            border-right: 1px solid ${instance.data.colors.border};
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .tp-sidebar-header {
            padding: 16px;
            border-bottom: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-sidebar-title {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: ${instance.data.colors.textMuted};
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .tp-sidebar-title::before {
            content: '';
            width: 8px;
            height: 8px;
            background: ${instance.data.colors.primary};
            border-radius: 2px;
        }

        .tp-search-container {
            position: relative;
        }

        .tp-search-input {
            width: 100%;
            padding: 10px 12px 10px 36px;
            background: ${instance.data.colors.background};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 6px;
            color: ${instance.data.colors.text};
            font-size: 13px;
            font-family: 'Inter', sans-serif;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
        }

        .tp-search-input:focus {
            border-color: ${instance.data.colors.primary};
            box-shadow: 0 0 0 3px ${instance.data.colors.primary}22;
        }

        .tp-search-icon {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: ${instance.data.colors.textMuted};
            font-size: 14px;
        }

        .tp-filter-tabs {
            display: flex;
            gap: 4px;
            margin-top: 12px;
        }

        .tp-filter-tab {
            flex: 1;
            padding: 6px 8px;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            background: transparent;
            border: 1px solid ${instance.data.colors.border};
            border-radius: 4px;
            color: ${instance.data.colors.textMuted};
            cursor: pointer;
            transition: all 0.2s;
        }

        .tp-filter-tab:hover {
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-filter-tab.active {
            background: ${instance.data.colors.primary};
            border-color: ${instance.data.colors.primary};
            color: ${instance.data.colors.text};
        }

        .tp-manifest-list {
            flex: 1;
            overflow-y: auto;
            padding: 12px;
        }

        .tp-manifest-item {
            background: ${instance.data.colors.surfaceLight};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 8px;
            padding: 14px;
            margin-bottom: 8px;
            cursor: pointer;
            transition: all 0.2s;
        }

        .tp-manifest-item:hover {
            border-color: ${instance.data.colors.primary}66;
            transform: translateX(2px);
        }

        .tp-manifest-item.active {
            border-color: ${instance.data.colors.primary};
            background: ${instance.data.colors.primary}11;
        }

        .tp-manifest-item.locked {
            opacity: 0.7;
        }

        .tp-manifest-name {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .tp-manifest-meta {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 11px;
            color: ${instance.data.colors.textMuted};
        }

        .tp-manifest-status {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        .tp-manifest-status.draft {
            background: ${instance.data.colors.pending}22;
            color: ${instance.data.colors.pending};
        }

        .tp-manifest-status.active {
            background: ${instance.data.colors.inProgress}22;
            color: ${instance.data.colors.inProgress};
        }

        .tp-manifest-status.completed {
            background: ${instance.data.colors.completed}22;
            color: ${instance.data.colors.completed};
        }

        .tp-manifest-progress {
            width: 100%;
            height: 4px;
            background: ${instance.data.colors.border};
            border-radius: 2px;
            margin-top: 10px;
            overflow: hidden;
        }

        .tp-manifest-progress-bar {
            height: 100%;
            background: linear-gradient(90deg, ${instance.data.colors.primary}, ${instance.data.colors.success});
            border-radius: 2px;
            transition: width 0.3s ease;
        }

        .tp-sidebar-footer {
            padding: 12px;
            border-top: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 16px;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.5px;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
            font-family: 'Inter', sans-serif;
        }

        .tp-btn-primary {
            background: ${instance.data.colors.primary};
            color: white;
        }

        .tp-btn-primary:hover {
            background: ${instance.data.colors.primary}dd;
            transform: translateY(-1px);
        }

        .tp-btn-success {
            background: ${instance.data.colors.success};
            color: ${instance.data.colors.background};
        }

        .tp-btn-destructive {
            background: ${instance.data.colors.destructive};
            color: white;
        }

        .tp-btn-outline {
            background: transparent;
            border: 1px solid ${instance.data.colors.border};
            color: ${instance.data.colors.text};
        }

        .tp-btn-outline:hover {
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-btn-block {
            width: 100%;
        }

        .tp-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none !important;
        }

        /* Main Content Area */
        .tp-main {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .tp-toolbar {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            background: ${instance.data.colors.surface};
            border-bottom: 1px solid ${instance.data.colors.border};
        }

        .tp-toolbar-title {
            font-size: 16px;
            font-weight: 700;
            flex: 1;
        }

        .tp-toolbar-stats {
            display: flex;
            gap: 16px;
        }

        .tp-stat {
            text-align: center;
        }

        .tp-stat-value {
            font-size: 18px;
            font-weight: 700;
            font-family: 'JetBrains Mono', monospace;
            color: ${instance.data.colors.success};
        }

        .tp-stat-label {
            font-size: 10px;
            color: ${instance.data.colors.textMuted};
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .tp-content {
            flex: 1;
            display: flex;
            overflow: hidden;
        }

        /* Map Container */
        .tp-map-container {
            flex: 1;
            position: relative;
        }

        .tp-map {
            width: 100%;
            height: 100%;
        }

        .tp-map-overlay {
            position: absolute;
            top: 12px;
            left: 12px;
            background: ${instance.data.colors.surface}ee;
            backdrop-filter: blur(8px);
            border-radius: 8px;
            padding: 12px;
            border: 1px solid ${instance.data.colors.border};
            z-index: 1000;
        }

        .tp-map-legend {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .tp-legend-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 11px;
        }

        .tp-legend-marker {
            width: 12px;
            height: 12px;
            border-radius: 50%;
        }

        /* Queue Panel */
        .tp-queue {
            width: 360px;
            min-width: 360px;
            background: ${instance.data.colors.surface};
            border-left: 1px solid ${instance.data.colors.border};
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .tp-queue-header {
            padding: 16px;
            border-bottom: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-queue-title {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: ${instance.data.colors.textMuted};
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .tp-queue-count {
            background: ${instance.data.colors.primary};
            color: white;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 11px;
            font-weight: 600;
        }

        .tp-queue-list {
            flex: 1;
            overflow-y: auto;
            padding: 12px;
        }

        .tp-stop-item {
            background: ${instance.data.colors.surfaceLight};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 8px;
            cursor: grab;
            transition: all 0.2s;
            position: relative;
        }

        .tp-stop-item:hover {
            border-color: ${instance.data.colors.primary}66;
        }

        .tp-stop-item.dragging {
            opacity: 0.5;
            cursor: grabbing;
        }

        .tp-stop-item.selected {
            border-color: ${instance.data.colors.primary};
            box-shadow: 0 0 0 3px ${instance.data.colors.primary}22;
        }

        .tp-stop-sequence {
            position: absolute;
            left: -8px;
            top: 50%;
            transform: translateY(-50%);
            width: 24px;
            height: 24px;
            background: ${instance.data.colors.primary};
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            font-family: 'JetBrains Mono', monospace;
        }

        .tp-stop-header {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            margin-left: 16px;
        }

        .tp-stop-content {
            flex: 1;
        }

        .tp-stop-address {
            font-size: 13px;
            font-weight: 600;
            margin-bottom: 4px;
            line-height: 1.3;
        }

        .tp-stop-meta {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 11px;
            color: ${instance.data.colors.textMuted};
        }

        .tp-stop-priority {
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        .tp-stop-priority.high {
            background: ${instance.data.colors.destructive}22;
            color: ${instance.data.colors.destructive};
        }

        .tp-stop-priority.medium {
            background: ${instance.data.colors.inProgress}22;
            color: ${instance.data.colors.inProgress};
        }

        .tp-stop-priority.low {
            background: ${instance.data.colors.textMuted}22;
            color: ${instance.data.colors.textMuted};
        }

        .tp-stop-status-indicator {
            width: 8px;
            height: 8px;
            border-radius: 50%;
        }

        .tp-stop-status-indicator.pending {
            background: ${instance.data.colors.pending};
        }

        .tp-stop-status-indicator.in-progress {
            background: ${instance.data.colors.inProgress};
            animation: pulse 1.5s infinite;
        }

        .tp-stop-status-indicator.completed {
            background: ${instance.data.colors.completed};
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }

        .tp-stop-actions {
            display: flex;
            gap: 4px;
            margin-left: 16px;
            margin-top: 8px;
        }

        .tp-stop-action-btn {
            padding: 4px 8px;
            font-size: 10px;
            background: ${instance.data.colors.background};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 4px;
            color: ${instance.data.colors.textMuted};
            cursor: pointer;
            transition: all 0.2s;
        }

        .tp-stop-action-btn:hover {
            background: ${instance.data.colors.primary};
            border-color: ${instance.data.colors.primary};
            color: white;
        }

        .tp-stop-action-btn.destructive:hover {
            background: ${instance.data.colors.destructive};
            border-color: ${instance.data.colors.destructive};
        }

        .tp-queue-footer {
            padding: 12px;
            border-top: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-driver-select {
            width: 100%;
            padding: 10px 12px;
            background: ${instance.data.colors.background};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 6px;
            color: ${instance.data.colors.text};
            font-size: 13px;
            font-family: 'Inter', sans-serif;
            margin-bottom: 12px;
            outline: none;
            cursor: pointer;
        }

        .tp-driver-select:focus {
            border-color: ${instance.data.colors.primary};
        }

        /* Timeline Panel */
        .tp-timeline {
            width: 280px;
            min-width: 280px;
            background: ${instance.data.colors.surface};
            border-left: 1px solid ${instance.data.colors.border};
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .tp-timeline-header {
            padding: 16px;
            border-bottom: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-timeline-title {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: ${instance.data.colors.textMuted};
        }

        .tp-timeline-content {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
        }

        .tp-timeline-svg {
            width: 100%;
        }

        /* Traffic Panel */
        .tp-traffic-panel {
            position: absolute;
            bottom: 12px;
            left: 12px;
            right: 12px;
            background: ${instance.data.colors.surface}ee;
            backdrop-filter: blur(8px);
            border-radius: 8px;
            border: 1px solid ${instance.data.colors.border};
            z-index: 1000;
            max-height: 200px;
            overflow: hidden;
            display: none;
        }

        .tp-traffic-panel.visible {
            display: block;
        }

        .tp-traffic-header {
            padding: 12px 16px;
            border-bottom: 1px solid ${instance.data.colors.border};
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .tp-traffic-title {
            font-size: 12px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .tp-traffic-title::before {
            content: '';
            width: 8px;
            height: 8px;
            background: ${instance.data.colors.destructive};
            border-radius: 50%;
            animation: pulse 1s infinite;
        }

        .tp-traffic-content {
            padding: 12px 16px;
            max-height: 140px;
            overflow-y: auto;
        }

        .tp-traffic-alert {
            background: ${instance.data.colors.destructive}11;
            border: 1px solid ${instance.data.colors.destructive}44;
            border-radius: 6px;
            padding: 10px 12px;
            margin-bottom: 8px;
        }

        .tp-traffic-alert-text {
            font-size: 12px;
            margin-bottom: 6px;
        }

        .tp-traffic-source {
            font-size: 10px;
            color: ${instance.data.colors.primary};
            text-decoration: underline;
            cursor: pointer;
        }

        /* Modal */
        .tp-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            visibility: hidden;
            transition: all 0.2s;
        }

        .tp-modal-overlay.visible {
            opacity: 1;
            visibility: visible;
        }

        .tp-modal {
            background: ${instance.data.colors.surface};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 12px;
            width: 100%;
            max-width: 480px;
            transform: translateY(20px);
            transition: transform 0.2s;
        }

        .tp-modal-overlay.visible .tp-modal {
            transform: translateY(0);
        }

        .tp-modal-header {
            padding: 20px 24px;
            border-bottom: 1px solid ${instance.data.colors.border};
        }

        .tp-modal-title {
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 4px;
        }

        .tp-modal-subtitle {
            font-size: 13px;
            color: ${instance.data.colors.textMuted};
        }

        .tp-modal-body {
            padding: 24px;
        }

        .tp-modal-footer {
            padding: 16px 24px;
            border-top: 1px solid ${instance.data.colors.border};
            display: flex;
            justify-content: flex-end;
            gap: 12px;
        }

        .tp-form-group {
            margin-bottom: 16px;
        }

        .tp-form-label {
            display: block;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            color: ${instance.data.colors.textMuted};
            margin-bottom: 8px;
        }

        .tp-form-input {
            width: 100%;
            padding: 12px;
            background: ${instance.data.colors.background};
            border: 1px solid ${instance.data.colors.border};
            border-radius: 6px;
            color: ${instance.data.colors.text};
            font-size: 14px;
            font-family: 'Inter', sans-serif;
            outline: none;
        }

        .tp-form-input:focus {
            border-color: ${instance.data.colors.primary};
            box-shadow: 0 0 0 3px ${instance.data.colors.primary}22;
        }

        /* Lock Indicator */
        .tp-lock-banner {
            background: ${instance.data.colors.destructive}22;
            border-bottom: 1px solid ${instance.data.colors.destructive};
            padding: 8px 16px;
            display: none;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            font-weight: 600;
            color: ${instance.data.colors.destructive};
        }

        .tp-lock-banner.visible {
            display: flex;
        }

        /* Empty State */
        .tp-empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 48px 24px;
            text-align: center;
        }

        .tp-empty-icon {
            font-size: 48px;
            margin-bottom: 16px;
            opacity: 0.3;
        }

        .tp-empty-text {
            font-size: 14px;
            color: ${instance.data.colors.textMuted};
            max-width: 240px;
        }

        /* Custom Scrollbar */
        .tp-container ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }

        .tp-container ::-webkit-scrollbar-track {
            background: ${instance.data.colors.background};
        }

        .tp-container ::-webkit-scrollbar-thumb {
            background: ${instance.data.colors.border};
            border-radius: 3px;
        }

        .tp-container ::-webkit-scrollbar-thumb:hover {
            background: ${instance.data.colors.textMuted};
        }

        /* Grounding Sources */
        .tp-grounding-panel {
            padding: 12px;
            border-top: 1px solid ${instance.data.colors.border};
            background: ${instance.data.colors.surfaceLight};
        }

        .tp-grounding-title {
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 1px;
            text-transform: uppercase;
            color: ${instance.data.colors.textMuted};
            margin-bottom: 8px;
        }

        .tp-grounding-link {
            display: block;
            font-size: 11px;
            color: ${instance.data.colors.primary};
            text-decoration: none;
            padding: 4px 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .tp-grounding-link:hover {
            text-decoration: underline;
        }

        /* Hub Marker Style */
        .tp-hub-marker {
            background: ${instance.data.colors.success};
            border: 3px solid white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }

        /* AI Reasoning Badge */
        .tp-ai-reasoning {
            background: ${instance.data.colors.primary}22;
            border: 1px solid ${instance.data.colors.primary}44;
            border-radius: 4px;
            padding: 6px 8px;
            font-size: 10px;
            color: ${instance.data.colors.primary};
            margin-top: 6px;
            font-family: 'JetBrains Mono', monospace;
        }
    `;

    // Inject styles
    const styleElement = document.createElement('style');
    styleElement.textContent = styles;
    instance.canvas.appendChild(styleElement);

    // ============================================
    // HTML STRUCTURE
    // ============================================
    const html = `
        <div class="tp-container">
            <!-- Manifest Sidebar -->
            <div class="tp-sidebar" id="tp-sidebar">
                <div class="tp-sidebar-header">
                    <div class="tp-sidebar-title">Manifest Registry</div>
                    <div class="tp-search-container">
                        <span class="tp-search-icon">&#128269;</span>
                        <input type="text" class="tp-search-input" id="tp-manifest-search" placeholder="Search manifests...">
                    </div>
                    <div class="tp-filter-tabs">
                        <button class="tp-filter-tab active" data-filter="all">All</button>
                        <button class="tp-filter-tab" data-filter="draft">Draft</button>
                        <button class="tp-filter-tab" data-filter="active">Active</button>
                        <button class="tp-filter-tab" data-filter="completed">Done</button>
                    </div>
                </div>
                <div class="tp-manifest-list" id="tp-manifest-list">
                    <div class="tp-empty-state">
                        <div class="tp-empty-icon">&#128466;</div>
                        <div class="tp-empty-text">No manifests yet. Create your first delivery manifest to get started.</div>
                    </div>
                </div>
                <div class="tp-sidebar-footer">
                    <button class="tp-btn tp-btn-primary tp-btn-block" id="tp-new-manifest-btn">
                        + New Manifest
                    </button>
                </div>
            </div>

            <!-- Main Content -->
            <div class="tp-main">
                <div class="tp-lock-banner" id="tp-lock-banner">
                    &#128274; OPERATIONAL LOCK - This manifest is completed and read-only
                </div>
                <div class="tp-toolbar">
                    <div class="tp-toolbar-title" id="tp-current-manifest">No Manifest Selected</div>
                    <div class="tp-toolbar-stats">
                        <div class="tp-stat">
                            <div class="tp-stat-value" id="tp-stat-distance">0</div>
                            <div class="tp-stat-label">km</div>
                        </div>
                        <div class="tp-stat">
                            <div class="tp-stat-value" id="tp-stat-duration">0</div>
                            <div class="tp-stat-label">min</div>
                        </div>
                        <div class="tp-stat">
                            <div class="tp-stat-value" id="tp-stat-stops">0</div>
                            <div class="tp-stat-label">stops</div>
                        </div>
                    </div>
                    <button class="tp-btn tp-btn-outline" id="tp-traffic-btn" title="Check Traffic">
                        &#128678; Traffic
                    </button>
                    <button class="tp-btn tp-btn-success" id="tp-optimize-btn">
                        &#9889; Optimize Route
                    </button>
                </div>
                <div class="tp-content">
                    <!-- Map -->
                    <div class="tp-map-container">
                        <div class="tp-map" id="tp-map"></div>
                        <div class="tp-map-overlay">
                            <div class="tp-map-legend">
                                <div class="tp-legend-item">
                                    <div class="tp-legend-marker" style="background: ${instance.data.colors.success}"></div>
                                    <span>Hub (Start/End)</span>
                                </div>
                                <div class="tp-legend-item">
                                    <div class="tp-legend-marker" style="background: ${instance.data.colors.primary}"></div>
                                    <span>Pending Stop</span>
                                </div>
                                <div class="tp-legend-item">
                                    <div class="tp-legend-marker" style="background: ${instance.data.colors.inProgress}"></div>
                                    <span>In Progress</span>
                                </div>
                                <div class="tp-legend-item">
                                    <div class="tp-legend-marker" style="background: ${instance.data.colors.completed}"></div>
                                    <span>Completed</span>
                                </div>
                            </div>
                        </div>
                        <div class="tp-traffic-panel" id="tp-traffic-panel">
                            <div class="tp-traffic-header">
                                <div class="tp-traffic-title">Live Traffic Intelligence</div>
                                <button class="tp-btn tp-btn-outline" id="tp-close-traffic" style="padding: 4px 8px; font-size: 10px;">Close</button>
                            </div>
                            <div class="tp-traffic-content" id="tp-traffic-content">
                                <div class="tp-empty-state" style="padding: 24px;">
                                    <div class="tp-empty-text">Click "Check Traffic" to get AI-powered traffic intelligence for your route.</div>
                                </div>
                            </div>
                            <div class="tp-grounding-panel" id="tp-grounding-panel" style="display: none;">
                                <div class="tp-grounding-title">Grounding Sources</div>
                                <div id="tp-grounding-links"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Stop Queue -->
                    <div class="tp-queue">
                        <div class="tp-queue-header">
                            <div class="tp-queue-title">
                                <span>Delivery Queue</span>
                                <span class="tp-queue-count" id="tp-queue-count">0</span>
                            </div>
                        </div>
                        <div class="tp-queue-list" id="tp-queue-list">
                            <div class="tp-empty-state">
                                <div class="tp-empty-icon">&#128230;</div>
                                <div class="tp-empty-text">No stops in queue. Add stops to plan your route.</div>
                            </div>
                        </div>
                        <div class="tp-queue-footer">
                            <select class="tp-driver-select" id="tp-driver-select">
                                <option value="">Assign Driver...</option>
                            </select>
                            <div style="display: flex; gap: 8px;">
                                <button class="tp-btn tp-btn-outline" id="tp-add-stop-btn" style="flex: 1;">
                                    + Add Stop
                                </button>
                                <button class="tp-btn tp-btn-destructive" id="tp-clear-route-btn" style="flex: 1;" title="Clear all stops">
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Timeline -->
                    <div class="tp-timeline" id="tp-timeline">
                        <div class="tp-timeline-header">
                            <div class="tp-timeline-title">Sequence Timeline</div>
                        </div>
                        <div class="tp-timeline-content" id="tp-timeline-content">
                            <svg class="tp-timeline-svg" id="tp-timeline-svg"></svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modals -->
        <div class="tp-modal-overlay" id="tp-modal-overlay">
            <div class="tp-modal" id="tp-modal">
                <div class="tp-modal-header">
                    <div class="tp-modal-title" id="tp-modal-title">Modal Title</div>
                    <div class="tp-modal-subtitle" id="tp-modal-subtitle">Modal subtitle</div>
                </div>
                <div class="tp-modal-body" id="tp-modal-body"></div>
                <div class="tp-modal-footer" id="tp-modal-footer"></div>
            </div>
        </div>
    `;

    instance.canvas.innerHTML += html;

    // ============================================
    // CORE FUNCTIONS
    // ============================================

    // Initialize Google Maps
    instance.data.initMap = function(apiKey, lat, lng, zoom) {
        if (!window.google || !window.google.maps) {
            // Load Google Maps script
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&callback=initTourPlannerMap`;
            script.async = true;
            script.defer = true;

            window.initTourPlannerMap = function() {
                instance.data.createMap(lat, lng, zoom);
            };

            document.head.appendChild(script);
        } else {
            instance.data.createMap(lat, lng, zoom);
        }
    };

    instance.data.createMap = function(lat, lng, zoom) {
        const mapElement = instance.canvas.querySelector('#tp-map');

        instance.data.map = new google.maps.Map(mapElement, {
            center: { lat: lat || 51.5074, lng: lng || -0.1278 },
            zoom: zoom || 12,
            styles: [
                { elementType: "geometry", stylers: [{ color: "#1a1a24" }] },
                { elementType: "labels.text.stroke", stylers: [{ color: "#1a1a24" }] },
                { elementType: "labels.text.fill", stylers: [{ color: "#8888aa" }] },
                { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a2a3a" }] },
                { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a1a24" }] },
                { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3a3a4a" }] },
                { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a0a14" }] },
                { featureType: "poi", elementType: "geometry", stylers: [{ color: "#1a1a24" }] },
                { featureType: "transit", elementType: "geometry", stylers: [{ color: "#1a1a24" }] }
            ],
            disableDefaultUI: false,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            zoomControl: true
        });

        // Add traffic layer if enabled
        instance.data.trafficLayer = new google.maps.TrafficLayer();
    };

    // Add marker to map
    instance.data.addMarker = function(stop, index, isHub = false) {
        if (!instance.data.map) return null;

        const statusColors = {
            'pending': instance.data.colors.pending,
            'in-progress': instance.data.colors.inProgress,
            'completed': instance.data.colors.completed
        };

        const color = isHub ? instance.data.colors.success : (statusColors[stop.status] || instance.data.colors.primary);

        const marker = new google.maps.Marker({
            position: { lat: parseFloat(stop.lat), lng: parseFloat(stop.lng) },
            map: instance.data.map,
            title: stop.address,
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: isHub ? 12 : 10,
                fillColor: color,
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2
            },
            label: isHub ? '' : {
                text: String(index + 1),
                color: '#ffffff',
                fontSize: '10px',
                fontWeight: 'bold'
            }
        });

        // Info window
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="font-family: Inter, sans-serif; padding: 8px;">
                    <div style="font-weight: 600; margin-bottom: 4px;">${isHub ? 'HUB' : `Stop ${index + 1}`}</div>
                    <div style="font-size: 12px; color: #666;">${stop.address}</div>
                    ${stop.notes ? `<div style="font-size: 11px; margin-top: 4px; color: #888;">${stop.notes}</div>` : ''}
                </div>
            `
        });

        marker.addListener('click', function() {
            infoWindow.open(instance.data.map, marker);
            if (!isHub) {
                instance.publishState('selected_stop_id', stop.id);
                context.triggerEvent('marker_clicked');
            }
        });

        return marker;
    };

    // Draw route polyline using OSRM
    instance.data.drawRoute = async function(stops, osrmUrl) {
        // Clear existing polylines
        instance.data.routePolylines.forEach(p => p.setMap(null));
        instance.data.routePolylines = [];

        if (stops.length < 2) return;

        const coordinates = stops.map(s => `${s.lng},${s.lat}`).join(';');
        const url = `${osrmUrl}/route/v1/driving/${coordinates}?overview=full&geometries=polyline`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (data.code === 'Ok' && data.routes && data.routes[0]) {
                const route = data.routes[0];
                const decodedPath = google.maps.geometry.encoding.decodePath(route.geometry);

                const polyline = new google.maps.Polyline({
                    path: decodedPath,
                    geodesic: true,
                    strokeColor: instance.data.colors.primary,
                    strokeOpacity: 0.8,
                    strokeWeight: 4
                });

                polyline.setMap(instance.data.map);
                instance.data.routePolylines.push(polyline);

                // Update stats
                const distanceKm = (route.distance / 1000).toFixed(1);
                const durationMin = Math.round(route.duration / 60);

                instance.canvas.querySelector('#tp-stat-distance').textContent = distanceKm;
                instance.canvas.querySelector('#tp-stat-duration').textContent = durationMin;

                instance.publishState('total_distance', parseFloat(distanceKm));
                instance.publishState('total_duration', durationMin);

                // Fit bounds
                const bounds = new google.maps.LatLngBounds();
                decodedPath.forEach(point => bounds.extend(point));
                instance.data.map.fitBounds(bounds);
            }
        } catch (error) {
            console.error('OSRM routing error:', error);
            instance.publishState('last_error', 'Failed to calculate route');
            context.triggerEvent('error_occurred');
        }
    };

    // Render stop queue
    instance.data.renderStopQueue = function() {
        const queueList = instance.canvas.querySelector('#tp-queue-list');
        const queueCount = instance.canvas.querySelector('#tp-queue-count');
        const stops = instance.data.stops;

        queueCount.textContent = stops.length;

        if (stops.length === 0) {
            queueList.innerHTML = `
                <div class="tp-empty-state">
                    <div class="tp-empty-icon">&#128230;</div>
                    <div class="tp-empty-text">No stops in queue. Add stops to plan your route.</div>
                </div>
            `;
            return;
        }

        queueList.innerHTML = stops.map((stop, index) => `
            <div class="tp-stop-item" data-id="${stop.id}" data-index="${index}">
                <div class="tp-stop-sequence">${index + 1}</div>
                <div class="tp-stop-header">
                    <div class="tp-stop-content">
                        <div class="tp-stop-address">${stop.address}</div>
                        <div class="tp-stop-meta">
                            <span class="tp-stop-status-indicator ${stop.status}"></span>
                            <span>${stop.status.replace('-', ' ')}</span>
                            ${stop.priority ? `<span class="tp-stop-priority ${stop.priority}">${stop.priority}</span>` : ''}
                        </div>
                        ${stop.aiReasoning ? `<div class="tp-ai-reasoning">${stop.aiReasoning}</div>` : ''}
                    </div>
                </div>
                <div class="tp-stop-actions">
                    <button class="tp-stop-action-btn" data-action="status" data-id="${stop.id}">&#9889; Status</button>
                    <button class="tp-stop-action-btn" data-action="edit" data-id="${stop.id}">&#9998; Edit</button>
                    <button class="tp-stop-action-btn destructive" data-action="remove" data-id="${stop.id}">&#128465; Remove</button>
                </div>
            </div>
        `).join('');

        // Initialize SortableJS for drag-and-drop
        if (instance.data.sortable) {
            instance.data.sortable.destroy();
        }

        if (!instance.data.isLocked) {
            instance.data.sortable = new Sortable(queueList, {
                animation: 150,
                handle: '.tp-stop-item',
                ghostClass: 'dragging',
                onEnd: function(evt) {
                    const stopId = evt.item.dataset.id;
                    const newIndex = evt.newIndex;
                    instance.data.reorderStop(stopId, newIndex);
                }
            });
        }

        // Update stats
        instance.canvas.querySelector('#tp-stat-stops').textContent = stops.length;

        // Calculate progress
        const completedStops = stops.filter(s => s.status === 'completed').length;
        const progress = stops.length > 0 ? Math.round((completedStops / stops.length) * 100) : 0;
        instance.publishState('completion_progress', progress);
    };

    // Render D3 Timeline
    instance.data.renderTimeline = function() {
        const svg = d3.select(instance.canvas.querySelector('#tp-timeline-svg'));
        const stops = instance.data.stops;

        svg.selectAll('*').remove();

        if (stops.length === 0) return;

        const width = 240;
        const stopHeight = 80;
        const height = (stops.length + 1) * stopHeight + 40;

        svg.attr('height', height);

        const g = svg.append('g').attr('transform', 'translate(40, 20)');

        // Draw connecting line
        g.append('line')
            .attr('x1', 0)
            .attr('y1', 0)
            .attr('x2', 0)
            .attr('y2', stops.length * stopHeight)
            .attr('stroke', instance.data.colors.border)
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', '4,4');

        // Draw stops
        stops.forEach((stop, index) => {
            const y = index * stopHeight;
            const statusColors = {
                'pending': instance.data.colors.pending,
                'in-progress': instance.data.colors.inProgress,
                'completed': instance.data.colors.completed
            };
            const color = statusColors[stop.status] || instance.data.colors.primary;

            // Node circle
            g.append('circle')
                .attr('cx', 0)
                .attr('cy', y)
                .attr('r', 12)
                .attr('fill', color)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            // Sequence number
            g.append('text')
                .attr('x', 0)
                .attr('y', y + 4)
                .attr('text-anchor', 'middle')
                .attr('fill', '#fff')
                .attr('font-size', '10px')
                .attr('font-weight', 'bold')
                .attr('font-family', 'JetBrains Mono, monospace')
                .text(index + 1);

            // Stop info
            const infoGroup = g.append('g').attr('transform', `translate(24, ${y - 12})`);

            infoGroup.append('text')
                .attr('fill', instance.data.colors.text)
                .attr('font-size', '11px')
                .attr('font-weight', '600')
                .text(stop.address.substring(0, 22) + (stop.address.length > 22 ? '...' : ''));

            infoGroup.append('text')
                .attr('y', 16)
                .attr('fill', instance.data.colors.textMuted)
                .attr('font-size', '9px')
                .attr('text-transform', 'uppercase')
                .text(stop.status.toUpperCase());

            if (stop.aiReasoning) {
                infoGroup.append('text')
                    .attr('y', 32)
                    .attr('fill', instance.data.colors.primary)
                    .attr('font-size', '8px')
                    .attr('font-family', 'JetBrains Mono, monospace')
                    .text(stop.aiReasoning.substring(0, 28));
            }
        });

        // End hub indicator
        const endY = stops.length * stopHeight;
        g.append('circle')
            .attr('cx', 0)
            .attr('cy', endY)
            .attr('r', 12)
            .attr('fill', instance.data.colors.success)
            .attr('stroke', '#fff')
            .attr('stroke-width', 2);

        g.append('text')
            .attr('x', 24)
            .attr('y', endY + 4)
            .attr('fill', instance.data.colors.success)
            .attr('font-size', '10px')
            .attr('font-weight', '600')
            .text('RETURN TO HUB');
    };

    // Render manifest list
    instance.data.renderManifestList = function(filter = 'all', searchTerm = '') {
        const manifestList = instance.canvas.querySelector('#tp-manifest-list');
        let manifests = instance.data.manifests;

        // Apply filter
        if (filter !== 'all') {
            manifests = manifests.filter(m => m.status.toLowerCase() === filter);
        }

        // Apply search
        if (searchTerm) {
            manifests = manifests.filter(m =>
                m.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (manifests.length === 0) {
            manifestList.innerHTML = `
                <div class="tp-empty-state">
                    <div class="tp-empty-icon">&#128466;</div>
                    <div class="tp-empty-text">No manifests found matching your criteria.</div>
                </div>
            `;
            return;
        }

        manifestList.innerHTML = manifests.map(manifest => {
            const stopCount = manifest.stops ? manifest.stops.length : 0;
            const completedCount = manifest.stops ? manifest.stops.filter(s => s.status === 'completed').length : 0;
            const progress = stopCount > 0 ? Math.round((completedCount / stopCount) * 100) : 0;
            const isActive = manifest.id === instance.data.activeManifestId;
            const isLocked = manifest.status === 'Completed';

            return `
                <div class="tp-manifest-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}" data-id="${manifest.id}">
                    <div class="tp-manifest-name">
                        ${isLocked ? '&#128274;' : ''} ${manifest.name}
                    </div>
                    <div class="tp-manifest-meta">
                        <span class="tp-manifest-status ${manifest.status.toLowerCase()}">${manifest.status}</span>
                        <span>${stopCount} stops</span>
                        ${manifest.driver ? `<span>${manifest.driver}</span>` : ''}
                    </div>
                    <div class="tp-manifest-progress">
                        <div class="tp-manifest-progress-bar" style="width: ${progress}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    };

    // Reorder stop
    instance.data.reorderStop = function(stopId, newIndex) {
        const currentIndex = instance.data.stops.findIndex(s => s.id === stopId);
        if (currentIndex === -1 || currentIndex === newIndex) return;

        const [stop] = instance.data.stops.splice(currentIndex, 1);
        instance.data.stops.splice(newIndex, 0, stop);

        instance.data.renderStopQueue();
        instance.data.renderTimeline();
        instance.data.updateMapMarkers();

        instance.publishState('current_stops', JSON.stringify(instance.data.stops));
        context.triggerEvent('stop_reordered');
    };

    // Update map markers
    instance.data.updateMapMarkers = function() {
        // Clear existing markers
        instance.data.markers.forEach(m => m.setMap(null));
        instance.data.markers = [];

        // Add hub marker if coordinates exist
        if (instance.data.hubLat && instance.data.hubLng) {
            const hubMarker = instance.data.addMarker({
                lat: instance.data.hubLat,
                lng: instance.data.hubLng,
                address: instance.data.hubAddress || 'Hub'
            }, 0, true);
            if (hubMarker) instance.data.markers.push(hubMarker);
        }

        // Add stop markers
        instance.data.stops.forEach((stop, index) => {
            const marker = instance.data.addMarker(stop, index);
            if (marker) instance.data.markers.push(marker);
        });
    };

    // Show modal
    instance.data.showModal = function(title, subtitle, bodyContent, footerContent) {
        const overlay = instance.canvas.querySelector('#tp-modal-overlay');
        instance.canvas.querySelector('#tp-modal-title').textContent = title;
        instance.canvas.querySelector('#tp-modal-subtitle').textContent = subtitle;
        instance.canvas.querySelector('#tp-modal-body').innerHTML = bodyContent;
        instance.canvas.querySelector('#tp-modal-footer').innerHTML = footerContent;
        overlay.classList.add('visible');
    };

    // Hide modal
    instance.data.hideModal = function() {
        instance.canvas.querySelector('#tp-modal-overlay').classList.remove('visible');
    };

    // Geocode address using Nominatim
    instance.data.geocodeAddress = async function(address) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
                { headers: { 'User-Agent': 'TourPlannerPro/1.0' } }
            );
            const data = await response.json();

            if (data && data.length > 0) {
                return {
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon),
                    displayName: data[0].display_name
                };
            }
            return null;
        } catch (error) {
            console.error('Geocoding error:', error);
            return null;
        }
    };

    // ============================================
    // EVENT HANDLERS
    // ============================================

    // Modal close on overlay click
    instance.canvas.querySelector('#tp-modal-overlay').addEventListener('click', function(e) {
        if (e.target === this) {
            instance.data.hideModal();
        }
    });

    // New manifest button
    instance.canvas.querySelector('#tp-new-manifest-btn').addEventListener('click', function() {
        instance.data.showModal(
            'Create New Manifest',
            'Set up a new delivery manifest for route planning',
            `
                <div class="tp-form-group">
                    <label class="tp-form-label">Manifest Name</label>
                    <input type="text" class="tp-form-input" id="tp-new-manifest-name" placeholder="e.g., Morning Deliveries - Zone A">
                </div>
            `,
            `
                <button class="tp-btn tp-btn-outline" onclick="this.closest('.tp-modal-overlay').classList.remove('visible')">Cancel</button>
                <button class="tp-btn tp-btn-primary" id="tp-create-manifest-confirm">Create Manifest</button>
            `
        );

        // Focus input
        setTimeout(() => {
            instance.canvas.querySelector('#tp-new-manifest-name').focus();
        }, 100);

        // Create button handler
        instance.canvas.querySelector('#tp-create-manifest-confirm').addEventListener('click', function() {
            const nameInput = instance.canvas.querySelector('#tp-new-manifest-name');
            const name = nameInput.value.trim();

            if (!name) {
                nameInput.style.borderColor = instance.data.colors.destructive;
                return;
            }

            const newManifest = {
                id: 'manifest_' + Date.now(),
                name: name,
                status: 'Draft',
                stops: [],
                driver: null,
                createdAt: new Date().toISOString()
            };

            instance.data.manifests.push(newManifest);
            instance.data.activeManifestId = newManifest.id;
            instance.data.stops = [];
            instance.data.isLocked = false;

            instance.data.renderManifestList();
            instance.data.renderStopQueue();
            instance.data.renderTimeline();
            instance.data.updateMapMarkers();
            instance.data.hideModal();

            instance.canvas.querySelector('#tp-current-manifest').textContent = name;
            instance.canvas.querySelector('#tp-lock-banner').classList.remove('visible');

            instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
            instance.publishState('active_manifest_id', newManifest.id);
            instance.publishState('active_manifest_name', name);
            instance.publishState('current_stops', '[]');

            context.triggerEvent('manifest_selected');

            // Save to localStorage in sandbox mode
            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        });
    });

    // Manifest item click
    instance.canvas.querySelector('#tp-manifest-list').addEventListener('click', function(e) {
        const item = e.target.closest('.tp-manifest-item');
        if (!item) return;

        const manifestId = item.dataset.id;
        const manifest = instance.data.manifests.find(m => m.id === manifestId);
        if (!manifest) return;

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

        context.triggerEvent('manifest_selected');
    });

    // Filter tabs
    instance.canvas.querySelectorAll('.tp-filter-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            instance.canvas.querySelectorAll('.tp-filter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const searchTerm = instance.canvas.querySelector('#tp-manifest-search').value;
            instance.data.renderManifestList(this.dataset.filter, searchTerm);
        });
    });

    // Search input
    instance.canvas.querySelector('#tp-manifest-search').addEventListener('input', function() {
        const activeFilter = instance.canvas.querySelector('.tp-filter-tab.active').dataset.filter;
        instance.data.renderManifestList(activeFilter, this.value);
    });

    // Add stop button
    instance.canvas.querySelector('#tp-add-stop-btn').addEventListener('click', function() {
        if (instance.data.isLocked) return;
        if (!instance.data.activeManifestId) {
            alert('Please select or create a manifest first.');
            return;
        }

        instance.data.showModal(
            'Add Delivery Stop',
            'Enter the delivery address and details',
            `
                <div class="tp-form-group">
                    <label class="tp-form-label">Address</label>
                    <input type="text" class="tp-form-input" id="tp-stop-address" placeholder="Enter full address...">
                </div>
                <div class="tp-form-group">
                    <label class="tp-form-label">Notes (Optional)</label>
                    <input type="text" class="tp-form-input" id="tp-stop-notes" placeholder="Delivery instructions, contact info...">
                </div>
                <div class="tp-form-group">
                    <label class="tp-form-label">Priority</label>
                    <select class="tp-form-input" id="tp-stop-priority">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            `,
            `
                <button class="tp-btn tp-btn-outline" onclick="this.closest('.tp-modal-overlay').classList.remove('visible')">Cancel</button>
                <button class="tp-btn tp-btn-primary" id="tp-add-stop-confirm">Add Stop</button>
            `
        );

        setTimeout(() => {
            instance.canvas.querySelector('#tp-stop-address').focus();
        }, 100);

        instance.canvas.querySelector('#tp-add-stop-confirm').addEventListener('click', async function() {
            const address = instance.canvas.querySelector('#tp-stop-address').value.trim();
            const notes = instance.canvas.querySelector('#tp-stop-notes').value.trim();
            const priority = instance.canvas.querySelector('#tp-stop-priority').value;

            if (!address) {
                instance.canvas.querySelector('#tp-stop-address').style.borderColor = instance.data.colors.destructive;
                return;
            }

            this.disabled = true;
            this.textContent = 'Geocoding...';

            const geocoded = await instance.data.geocodeAddress(address);

            if (!geocoded) {
                this.disabled = false;
                this.textContent = 'Add Stop';
                alert('Could not find coordinates for this address. Please try a more specific address.');
                return;
            }

            const newStop = {
                id: 'stop_' + Date.now(),
                address: geocoded.displayName || address,
                lat: geocoded.lat,
                lng: geocoded.lng,
                notes: notes,
                priority: priority,
                status: 'pending'
            };

            instance.data.stops.push(newStop);

            // Update manifest
            const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
            if (manifest) {
                manifest.stops = instance.data.stops;
            }

            instance.data.renderStopQueue();
            instance.data.renderTimeline();
            instance.data.updateMapMarkers();
            instance.data.renderManifestList();
            instance.data.hideModal();

            instance.publishState('current_stops', JSON.stringify(instance.data.stops));
            context.triggerEvent('stop_added');
            context.triggerEvent('geocoding_complete');

            // Save to localStorage in sandbox mode
            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        });
    });

    // Stop actions (status, edit, remove)
    instance.canvas.querySelector('#tp-queue-list').addEventListener('click', function(e) {
        const btn = e.target.closest('.tp-stop-action-btn');
        if (!btn) return;
        if (instance.data.isLocked) return;

        const action = btn.dataset.action;
        const stopId = btn.dataset.id;
        const stop = instance.data.stops.find(s => s.id === stopId);
        if (!stop) return;

        if (action === 'remove') {
            instance.data.stops = instance.data.stops.filter(s => s.id !== stopId);
            const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
            if (manifest) manifest.stops = instance.data.stops;

            instance.data.renderStopQueue();
            instance.data.renderTimeline();
            instance.data.updateMapMarkers();
            instance.data.renderManifestList();

            instance.publishState('current_stops', JSON.stringify(instance.data.stops));
            context.triggerEvent('stop_removed');

            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        } else if (action === 'status') {
            const statusOptions = ['pending', 'in-progress', 'completed'];
            const currentIndex = statusOptions.indexOf(stop.status);
            const nextStatus = statusOptions[(currentIndex + 1) % statusOptions.length];
            stop.status = nextStatus;

            const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
            if (manifest) manifest.stops = instance.data.stops;

            instance.data.renderStopQueue();
            instance.data.renderTimeline();
            instance.data.updateMapMarkers();
            instance.data.renderManifestList();

            instance.publishState('current_stops', JSON.stringify(instance.data.stops));
            context.triggerEvent('stop_status_changed');

            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        } else if (action === 'edit') {
            instance.data.showModal(
                'Edit Stop',
                'Update stop details',
                `
                    <div class="tp-form-group">
                        <label class="tp-form-label">Address</label>
                        <input type="text" class="tp-form-input" id="tp-edit-address" value="${stop.address}">
                    </div>
                    <div class="tp-form-group">
                        <label class="tp-form-label">Notes</label>
                        <input type="text" class="tp-form-input" id="tp-edit-notes" value="${stop.notes || ''}">
                    </div>
                    <div class="tp-form-group">
                        <label class="tp-form-label">Priority</label>
                        <select class="tp-form-input" id="tp-edit-priority">
                            <option value="low" ${stop.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="medium" ${stop.priority === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="high" ${stop.priority === 'high' ? 'selected' : ''}>High</option>
                        </select>
                    </div>
                `,
                `
                    <button class="tp-btn tp-btn-outline" onclick="this.closest('.tp-modal-overlay').classList.remove('visible')">Cancel</button>
                    <button class="tp-btn tp-btn-primary" id="tp-edit-stop-confirm" data-stop-id="${stopId}">Save Changes</button>
                `
            );

            instance.canvas.querySelector('#tp-edit-stop-confirm').addEventListener('click', async function() {
                const newAddress = instance.canvas.querySelector('#tp-edit-address').value.trim();
                const newNotes = instance.canvas.querySelector('#tp-edit-notes').value.trim();
                const newPriority = instance.canvas.querySelector('#tp-edit-priority').value;
                const sid = this.dataset.stopId;
                const s = instance.data.stops.find(st => st.id === sid);
                if (!s) return;

                // Check if address changed and needs re-geocoding
                if (newAddress !== s.address) {
                    this.disabled = true;
                    this.textContent = 'Geocoding...';
                    const geocoded = await instance.data.geocodeAddress(newAddress);
                    if (geocoded) {
                        s.lat = geocoded.lat;
                        s.lng = geocoded.lng;
                        s.address = geocoded.displayName || newAddress;
                    }
                }

                s.notes = newNotes;
                s.priority = newPriority;

                const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
                if (manifest) manifest.stops = instance.data.stops;

                instance.data.renderStopQueue();
                instance.data.renderTimeline();
                instance.data.updateMapMarkers();
                instance.data.hideModal();

                instance.publishState('current_stops', JSON.stringify(instance.data.stops));

                if (instance.data.isSandboxMode) {
                    localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
                }
            });
        }
    });

    // Clear route button
    instance.canvas.querySelector('#tp-clear-route-btn').addEventListener('click', function() {
        if (instance.data.isLocked) return;
        if (instance.data.stops.length === 0) return;

        instance.data.showModal(
            'Clear All Stops',
            'This action cannot be undone',
            `<p style="color: ${instance.data.colors.destructive};">Are you sure you want to remove all ${instance.data.stops.length} stops from this manifest?</p>`,
            `
                <button class="tp-btn tp-btn-outline" onclick="this.closest('.tp-modal-overlay').classList.remove('visible')">Cancel</button>
                <button class="tp-btn tp-btn-destructive" id="tp-clear-confirm">Clear All Stops</button>
            `
        );

        instance.canvas.querySelector('#tp-clear-confirm').addEventListener('click', function() {
            instance.data.stops = [];
            const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
            if (manifest) manifest.stops = [];

            instance.data.routePolylines.forEach(p => p.setMap(null));
            instance.data.routePolylines = [];

            instance.data.renderStopQueue();
            instance.data.renderTimeline();
            instance.data.updateMapMarkers();
            instance.data.renderManifestList();
            instance.data.hideModal();

            instance.canvas.querySelector('#tp-stat-distance').textContent = '0';
            instance.canvas.querySelector('#tp-stat-duration').textContent = '0';

            instance.publishState('current_stops', '[]');
            instance.publishState('total_distance', 0);
            instance.publishState('total_duration', 0);

            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        });
    });

    // Optimize route button
    instance.canvas.querySelector('#tp-optimize-btn').addEventListener('click', async function() {
        if (instance.data.stops.length < 2) {
            alert('Add at least 2 stops to optimize the route.');
            return;
        }

        this.disabled = true;
        this.innerHTML = '&#9889; Optimizing...';

        try {
            // Build coordinates for OSRM optimization
            let allPoints = [];

            // Add hub if available
            if (instance.data.hubLat && instance.data.hubLng) {
                allPoints.push({ lat: instance.data.hubLat, lng: instance.data.hubLng, isHub: true });
            }

            // Add stops
            instance.data.stops.forEach(stop => {
                allPoints.push({ ...stop, isHub: false });
            });

            // Add hub at end for round trip
            if (instance.data.hubLat && instance.data.hubLng) {
                allPoints.push({ lat: instance.data.hubLat, lng: instance.data.hubLng, isHub: true });
            }

            const coordinates = allPoints.map(p => `${p.lng},${p.lat}`).join(';');
            const osrmUrl = instance.data.osrmUrl || 'https://router.project-osrm.org';

            // Use OSRM trip service for TSP optimization
            const tripUrl = `${osrmUrl}/trip/v1/driving/${coordinates}?source=first&destination=last&roundtrip=false&geometries=polyline&overview=full`;

            const response = await fetch(tripUrl);
            const data = await response.json();

            if (data.code === 'Ok' && data.trips && data.trips[0]) {
                const trip = data.trips[0];
                const waypoints = data.waypoints;

                // Reorder stops based on optimization (skip hub waypoints)
                const newStopOrder = [];
                const stopWaypoints = waypoints.filter((wp, idx) => {
                    // Skip first and potentially last waypoints if they're the hub
                    if (instance.data.hubLat && instance.data.hubLng) {
                        return idx > 0 && idx < waypoints.length - 1;
                    }
                    return true;
                });

                stopWaypoints.sort((a, b) => a.waypoint_index - b.waypoint_index);

                stopWaypoints.forEach(wp => {
                    // Find closest stop to this waypoint
                    let closestStop = null;
                    let closestDist = Infinity;

                    instance.data.stops.forEach(stop => {
                        if (newStopOrder.includes(stop)) return;
                        const dist = Math.sqrt(
                            Math.pow(stop.lat - wp.location[1], 2) +
                            Math.pow(stop.lng - wp.location[0], 2)
                        );
                        if (dist < closestDist) {
                            closestDist = dist;
                            closestStop = stop;
                        }
                    });

                    if (closestStop) {
                        closestStop.aiReasoning = `Seq: ${newStopOrder.length + 1} | ${(trip.distance / 1000).toFixed(1)}km total`;
                        newStopOrder.push(closestStop);
                    }
                });

                // If we have remaining stops that weren't matched, append them
                instance.data.stops.forEach(stop => {
                    if (!newStopOrder.includes(stop)) {
                        newStopOrder.push(stop);
                    }
                });

                instance.data.stops = newStopOrder;
                instance.data.aiReasoning = newStopOrder.map((s, i) => ({
                    stopId: s.id,
                    sequence: i + 1,
                    reasoning: s.aiReasoning
                }));

                // Update manifest
                const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
                if (manifest) manifest.stops = instance.data.stops;

                // Draw optimized route
                await instance.data.drawRoute(allPoints, osrmUrl);

                instance.data.renderStopQueue();
                instance.data.renderTimeline();
                instance.data.updateMapMarkers();
                instance.data.renderManifestList();

                instance.publishState('current_stops', JSON.stringify(instance.data.stops));
                instance.publishState('optimized_route', JSON.stringify({
                    distance: trip.distance,
                    duration: trip.duration,
                    geometry: trip.geometry
                }));
                instance.publishState('ai_reasoning', JSON.stringify(instance.data.aiReasoning));

                context.triggerEvent('route_optimized');

                if (instance.data.isSandboxMode) {
                    localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
                }
            } else {
                throw new Error('Optimization failed');
            }
        } catch (error) {
            console.error('Route optimization error:', error);
            instance.publishState('last_error', 'Route optimization failed: ' + error.message);
            context.triggerEvent('error_occurred');
            alert('Route optimization failed. Please try again.');
        }

        this.disabled = false;
        this.innerHTML = '&#9889; Optimize Route';
    });

    // Traffic button
    instance.canvas.querySelector('#tp-traffic-btn').addEventListener('click', function() {
        const panel = instance.canvas.querySelector('#tp-traffic-panel');
        panel.classList.toggle('visible');

        if (panel.classList.contains('visible') && instance.data.map && instance.data.trafficLayer) {
            instance.data.trafficLayer.setMap(instance.data.map);
        }
    });

    // Close traffic panel
    instance.canvas.querySelector('#tp-close-traffic').addEventListener('click', function() {
        instance.canvas.querySelector('#tp-traffic-panel').classList.remove('visible');
        if (instance.data.trafficLayer) {
            instance.data.trafficLayer.setMap(null);
        }
    });

    // Driver select
    instance.canvas.querySelector('#tp-driver-select').addEventListener('change', function() {
        if (instance.data.isLocked) {
            this.value = '';
            return;
        }

        const driverId = this.value;
        const driver = instance.data.drivers.find(d => d.id === driverId);

        if (driver) {
            const manifest = instance.data.manifests.find(m => m.id === instance.data.activeManifestId);
            if (manifest) {
                manifest.driver = driver.name;
                manifest.driverId = driver.id;
            }

            instance.data.renderManifestList();

            instance.publishState('assigned_driver_id', driver.id);
            instance.publishState('assigned_driver_name', driver.name);
            context.triggerEvent('driver_assigned');

            if (instance.data.isSandboxMode) {
                localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
            }
        }
    });

    // Load sandbox data if enabled
    instance.data.loadSandboxData = function() {
        const savedManifests = localStorage.getItem('tp_manifests');
        if (savedManifests) {
            try {
                instance.data.manifests = JSON.parse(savedManifests);
                instance.data.renderManifestList();
                instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
            } catch (e) {
                console.error('Failed to load sandbox data:', e);
            }
        }
    };

    // Publish initial states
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
