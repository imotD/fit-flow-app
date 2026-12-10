// Fit Flow — workout.audio.play (PBI-0.3 Bagian B)
package com.tomlabs.fitflow.bridge

import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod

/** { soundId: String, volume?: Number } -> putar klip dari SoundPool. */
class AudioPlayMethod : BaseBridgeMethod("workout.audio.play") {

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
        val soundId = params["soundId"] as? String
        if (soundId.isNullOrBlank()) {
            fail(callback, "invalid_params")
            return
        }
        val volume = (params["volume"] as? Number)?.toFloat() ?: DEFAULT_VOLUME
        val loaded = AudioEngine.play(context, soundId, volume)
        if (!loaded) {
            // Graceful: latihan tetap jalan di JS tanpa suara ini.
            fail(callback, "sound_not_loaded")
            return
        }
        reply(callback, emptyMap())
    }

    private companion object {
        const val DEFAULT_VOLUME = 1.0f
    }
}
