function(instance, properties, context) {
    const manifestId = properties.manifest_id;
    const shouldLock = properties.lock;
    const overrideCode = properties.override_code;

    const manifest = instance.data.manifests.find(m => m.id === manifestId);

    if (!manifest) {
        instance.publishState('last_error', 'Manifest not found');
        context.triggerEvent('error_occurred');
        return;
    }

    // Unlocking a completed manifest requires override code
    if (!shouldLock && manifest.status === 'Completed') {
        // For security, require an override code to unlock
        // In production, this would be validated server-side
        if (!overrideCode || overrideCode.length < 4) {
            instance.data.showModal(
                'Security Override Required',
                'Unlocking a completed manifest requires authorization',
                `
                    <div class="tp-form-group">
                        <label class="tp-form-label">Override Code</label>
                        <input type="password" class="tp-form-input" id="tp-override-input" placeholder="Enter security code...">
                    </div>
                    <p style="font-size: 11px; color: ${instance.data.colors.destructive};">
                        Warning: Unlocking a completed manifest may affect audit trails and delivery records.
                    </p>
                `,
                `
                    <button class="tp-btn tp-btn-outline" onclick="this.closest('.tp-modal-overlay').classList.remove('visible')">Cancel</button>
                    <button class="tp-btn tp-btn-destructive" id="tp-override-confirm">Authorize Unlock</button>
                `
            );

            instance.canvas.querySelector('#tp-override-confirm').addEventListener('click', function() {
                const code = instance.canvas.querySelector('#tp-override-input').value;
                if (code && code.length >= 4) {
                    manifest.status = 'Active';
                    instance.data.isLocked = false;
                    instance.data.renderManifestList();
                    instance.canvas.querySelector('#tp-lock-banner').classList.remove('visible');
                    instance.data.hideModal();
                    instance.publishState('is_locked', false);
                    context.triggerEvent('manifest_locked');

                    if (instance.data.isSandboxMode) {
                        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
                    }
                }
            });
            return;
        }
    }

    // Lock the manifest
    if (shouldLock) {
        manifest.status = 'Completed';
        manifest.completedAt = new Date().toISOString();

        if (manifestId === instance.data.activeManifestId) {
            instance.data.isLocked = true;
            instance.canvas.querySelector('#tp-lock-banner').classList.add('visible');
        }
    } else {
        manifest.status = 'Active';
        if (manifestId === instance.data.activeManifestId) {
            instance.data.isLocked = false;
            instance.canvas.querySelector('#tp-lock-banner').classList.remove('visible');
        }
    }

    instance.data.renderManifestList();
    instance.publishState('is_locked', instance.data.isLocked);
    instance.publishState('all_manifests', JSON.stringify(instance.data.manifests));
    context.triggerEvent('manifest_locked');

    if (instance.data.isSandboxMode) {
        localStorage.setItem('tp_manifests', JSON.stringify(instance.data.manifests));
    }
}
