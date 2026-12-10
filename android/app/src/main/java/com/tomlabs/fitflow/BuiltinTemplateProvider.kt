// Fit Flow — Template provider aset lokal (adaptasi template Sparkling 2.0.1, PBI-0.3 Bagian A)
package com.tomlabs.fitflow

import android.content.Context
import com.lynx.tasm.provider.AbsTemplateProvider
import java.io.ByteArrayOutputStream
import java.io.IOException

/** Memuat `main.lynx.bundle` dari assets di background thread. */
class BuiltinTemplateProvider(context: Context) : AbsTemplateProvider() {

    private val appContext: Context = context.applicationContext

    override fun loadTemplate(uri: String, callback: Callback) {
        Thread {
            try {
                appContext.assets.open(uri).use { inputStream ->
                    ByteArrayOutputStream().use { output ->
                        inputStream.copyTo(output, BUFFER_SIZE)
                        callback.onSuccess(output.toByteArray())
                    }
                }
            } catch (e: IOException) {
                callback.onFailed(e.message)
            }
        }.start()
    }

    private companion object {
        const val BUFFER_SIZE = 1024
    }
}
