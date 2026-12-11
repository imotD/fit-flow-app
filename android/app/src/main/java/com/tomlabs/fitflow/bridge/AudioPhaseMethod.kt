// Fit Flow — workout.audio.setAudioPhase (PBI-0.3 Bagian B)
package com.tomlabs.fitflow.bridge

import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod

/**
 * { phase: 'active' | 'transition' | 'idle' }.
 * 'transition' = fokus MAY_DUCK singkat lalu lepas; 'active'/'idle' = tanpa fokus.
 * Kegagalan fokus diabaikan (tetap sukses) agar latihan tidak terhenti.
 */
class AudioPhaseMethod : BaseBridgeMethod("workout.audio.setAudioPhase") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext()
        if (context == null) {
            fail(callback, "no_context")
            return
        }
        when (params["phase"] as? String) {
            PHASE_TRANSITION -> AudioEngine.requestTransientFocus(context)
            PHASE_ACTIVE, PHASE_IDLE -> AudioEngine.abandonFocus(context)
            else -> {
                fail(callback, "invalid_params")
                return
            }
        }
        reply(callback, emptyMap())
    }

    private companion object {
        const val PHASE_ACTIVE = "active"
        const val PHASE_TRANSITION = "transition"
        const val PHASE_IDLE = "idle"
    }
}
