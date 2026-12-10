// Fit Flow — workout.storage.exportJsonFile / importJsonFile via SAF (PBI-0.3 Bagian B)
// Callback dipending di registry statis; SafProxyActivity yang melanjutkan respons.
package com.tomlabs.fitflow.bridge

import android.content.Context
import android.content.Intent
import android.os.Bundle
import com.tomlabs.fitflow.SafProxyActivity
import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

/** Registry pending callback per request (thread-safe, 1 slot per request). */
object SafCallbacks {
    private val pending = ConcurrentHashMap<String, IDLBridgeMethod.Callback>()

    fun put(requestId: String, callback: IDLBridgeMethod.Callback) {
        pending[requestId] = callback
    }

    fun take(requestId: String): IDLBridgeMethod.Callback? = pending.remove(requestId)
}

const val SAF_EXTRA_MODE = "mode"
const val SAF_EXTRA_REQUEST_ID = "requestId"
const val SAF_EXTRA_FILENAME = "filename"
const val SAF_EXTRA_CONTENT = "contentJson"
const val SAF_MODE_EXPORT = "export"
const val SAF_MODE_IMPORT = "import"

internal fun launchSafProxy(context: Context, extras: Bundle) {
    val intent = Intent(context, SafProxyActivity::class.java)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        .putExtras(extras)
    context.startActivity(intent)
}

internal fun bridgeParams(
    mode: String,
    requestId: String,
    filename: String?,
    contentJson: String?
): Bundle = Bundle().apply {
    putString(SAF_EXTRA_MODE, mode)
    putString(SAF_EXTRA_REQUEST_ID, requestId)
    putString(SAF_EXTRA_FILENAME, filename)
    putString(SAF_EXTRA_CONTENT, contentJson)
}

/** { filename, contentJson } -> SAF CreateDocument("application/json"). */
class StorageExportMethod : BaseBridgeMethod("workout.storage.exportJsonFile") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val filename = params["filename"] as? String ?: return fail(callback, "invalid_params")
        val contentJson = params["contentJson"] as? String ?: return fail(callback, "invalid_params")
        if (filename.isBlank()) return fail(callback, "invalid_params")
        val requestId = UUID.randomUUID().toString()
        SafCallbacks.put(requestId, callback)
        launchSafProxy(context, bridgeParams(SAF_MODE_EXPORT, requestId, filename, contentJson))
    }
}

/** {} -> picker SAF OpenDocument, balas data { contentJson: String }. */
class StorageImportMethod : BaseBridgeMethod("workout.storage.importJsonFile") {

    override fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        val context = appContext() ?: return fail(callback, "no_context")
        val requestId = UUID.randomUUID().toString()
        SafCallbacks.put(requestId, callback)
        launchSafProxy(context, bridgeParams(SAF_MODE_IMPORT, requestId, null, null))
    }
}
