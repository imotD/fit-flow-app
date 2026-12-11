// Fit Flow — Proxy activity SAF (PBI-0.3 Bagian B)
// Transparan; melanjutkan callback bridge yang dipending di SafCallbacks.
package com.tomlabs.fitflow

import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import com.tomlabs.fitflow.bridge.SAF_EXTRA_CONTENT
import com.tomlabs.fitflow.bridge.SAF_EXTRA_FILENAME
import com.tomlabs.fitflow.bridge.SAF_EXTRA_MODE
import com.tomlabs.fitflow.bridge.SAF_EXTRA_REQUEST_ID
import com.tomlabs.fitflow.bridge.SAF_MODE_EXPORT
import com.tomlabs.fitflow.bridge.SAF_MODE_IMPORT
import com.tomlabs.fitflow.bridge.SafCallbacks
import java.io.IOException

class SafProxyActivity : ComponentActivity() {

    private var requestId: String? = null
    private var contentJson: String? = null

    private val exportLauncher =
        registerForActivityResult(ActivityResultContracts.CreateDocument(JSON_MIME)) { uri ->
            onExportResult(uri)
        }

    private val importLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            onImportResult(uri)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestId = intent.getStringExtra(SAF_EXTRA_REQUEST_ID)
        contentJson = intent.getStringExtra(SAF_EXTRA_CONTENT)
        when (intent.getStringExtra(SAF_EXTRA_MODE)) {
            SAF_MODE_EXPORT -> exportLauncher.launch(intent.getStringExtra(SAF_EXTRA_FILENAME) ?: "")
            SAF_MODE_IMPORT -> importLauncher.launch(arrayOf(JSON_MIME))
            else -> finishWithFailure("invalid_mode")
        }
    }

    private fun onExportResult(uri: Uri?) {
        if (uri == null) return finishWithFailure("cancelled")
        try {
            contentResolver.openOutputStream(uri)?.use { out ->
                out.write((contentJson ?: "").toByteArray())
            } ?: throw IOException("output stream null")
            resolve(replyData = mapOf("savedTo" to uri.toString()), failureMsg = null)
        } catch (e: IOException) {
            resolve(null, "export_failed")
        } catch (e: SecurityException) {
            resolve(null, "export_failed")
        }
    }

    private fun onImportResult(uri: Uri?) {
        if (uri == null) return finishWithFailure("cancelled")
        try {
            val text = contentResolver.openInputStream(uri)?.use { input ->
                input.readBytes().decodeToString()
            } ?: throw IOException("input stream null")
            resolve(replyData = mapOf("contentJson" to text), failureMsg = null)
        } catch (e: IOException) {
            resolve(null, "import_failed")
        } catch (e: SecurityException) {
            resolve(null, "import_failed")
        }
    }

    private fun finishWithFailure(msg: String) {
        resolve(null, msg)
    }

    /** Balas callback pending (atau buang bila hilang), lalu tutup activity. */
    private fun resolve(replyData: Map<String, Any?>?, failureMsg: String?) {
        val id = requestId
        requestId = null
        val callback = id?.let { SafCallbacks.take(it) }
        if (callback != null) {
            if (replyData != null && failureMsg == null) {
                callback.invoke(mapOf("code" to 0, "msg" to "ok", "data" to replyData))
            } else {
                callback.invoke(mapOf("code" to -1, "msg" to (failureMsg ?: "cancelled")))
            }
        }
        finish()
    }

    override fun onDestroy() {
        // Bersihkan pending callback agar tidak bocor bila activity dibunuh sistem.
        requestId?.let { SafCallbacks.take(it) }
        requestId = null
        super.onDestroy()
    }

    private companion object {
        const val JSON_MIME = "application/json"
    }
}
