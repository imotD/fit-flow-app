// Fit Flow — workout.audio.preload (PBI-0.3 Bagian B)
package com.tomlabs.fitflow.bridge

import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod

/** { assets: String[] } -> muat klip ke SoundPool. Aset gagal dilaporkan per item. */
class AudioPreloadMethod : BaseBridgeMethod("workout.audio.preload") {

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
        val assets = (params["assets"] as? List<*>)
            ?.filterIsInstance<String>()
            .orEmpty()
        if (assets.isEmpty()) {
            fail(callback, "invalid_params")
            return
        }
        val failed = AudioEngine.preload(context, assets)
        if (failed == null) {
            fail(callback, "soundpool_init_failed")
            return
        }
        // Sukses (code 0) walau ada item gagal: latihan tetap berjalan tanpa klip tersebut.
        reply(callback, mapOf("failed" to failed))
    }
}
