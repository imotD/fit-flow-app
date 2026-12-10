// Fit Flow — workout.wakeLock.setKeepScreenOn (PBI-0.3 Bagian B)
package com.tomlabs.fitflow.bridge

import android.view.WindowManager
import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod

/** { enabled: Boolean } -> FLAG_KEEP_SCREEN_ON pada Activity aktif. */
class WakeLockMethod : BaseBridgeMethod("workout.wakeLock.setKeepScreenOn") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val enabled = params["enabled"] as? Boolean
        if (enabled == null) {
            fail(callback, "invalid_params")
            return
        }
        val activity = ownerActivity()
        if (activity == null) {
            // Graceful: latihan tetap jalan tanpa keep-screen-on.
            fail(callback, "no_activity")
            return
        }
        val window = activity.window
        if (enabled) {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        reply(callback, emptyMap())
    }
}
