// Fit Flow — workout.storage.get/set/remove/getAllKeys (PBI-0.3 Bagian B)
// SharedPreferences privat; data korup tidak pernah dihapus otomatis.
package com.tomlabs.fitflow.bridge

import android.content.Context
import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod

private const val PREFS_NAME = "fit_flow_prefs"

private fun prefs(context: Context) =
    context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

/** { key } -> data { value?: String } */
class StorageGetMethod : BaseBridgeMethod("workout.storage.get") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val key = params["key"] as? String ?: return fail(callback, "invalid_params")
        val value = prefs(context).getString(key, null)
        // Jangan kirim nilai null: Sparkling transformPlatformDataToMap gagal pada map
        // yang berisi null. Key absen -> data map kosong; JS resolve ke null via `data?.value ?? null`.
        if (value == null) {
            reply(callback, emptyMap())
        } else {
            reply(callback, mapOf("value" to value))
        }
    }
}

/** { key, value? } -> tulis SharedPreferences. */
class StorageSetMethod : BaseBridgeMethod("workout.storage.set") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val key = params["key"] as? String ?: return fail(callback, "invalid_params")
        val value = params["value"] as? String ?: ""
        prefs(context).edit().putString(key, value).apply()
        reply(callback, emptyMap())
    }
}

/** { key } -> hapus satu key. */
class StorageRemoveMethod : BaseBridgeMethod("workout.storage.remove") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val key = params["key"] as? String ?: return fail(callback, "invalid_params")
        prefs(context).edit().remove(key).apply()
        reply(callback, emptyMap())
    }
}

/** {} -> data { keys: String[] } untuk fitur Export/Import JSON. */
class StorageGetAllKeysMethod : BaseBridgeMethod("workout.storage.getAllKeys") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val keys = prefs(context).all.keys.toList()
        reply(callback, mapOf("keys" to keys))
    }
}
