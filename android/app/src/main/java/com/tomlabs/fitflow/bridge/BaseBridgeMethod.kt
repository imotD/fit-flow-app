// Fit Flow — Basis modul bridge (PBI-0.3 Bagian B)
// Membungkus boilerplate IDLBridgeMethod + guard exception (tidak ada exception
// yang menembus ke bridge; semua callback dibalas dengan {code, msg, data}).
package com.tomlabs.fitflow.bridge

import android.app.Activity
import android.content.Context
import com.tiktok.sparkling.method.registry.core.BridgePlatformType
import com.tiktok.sparkling.method.registry.core.IBridgeContext
import com.tiktok.sparkling.method.registry.core.IDLBridgeMethod
import com.tiktok.sparkling.method.registry.core.model.context.ContextProviderFactory

abstract class BaseBridgeMethod(override val name: String) : IDLBridgeMethod {

    protected var currentBridgeContext: IBridgeContext? = null

    // Method sederhana tanpa anotasi IDL: paksa jalur realHandle langsung agar
    // params/result tidak ditransform typed processor (default InCompatible gagal).
    override val compatibility: IDLBridgeMethod.Compatibility =
        IDLBridgeMethod.Compatibility.Compatible

    final override fun realHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    ) {
        try {
            doHandle(params, callback, type)
        } catch (e: Throwable) {
            fail(callback, "bridge_exception")
        }
    }

    protected abstract fun doHandle(
        params: Map<String, Any?>,
        callback: IDLBridgeMethod.Callback,
        type: BridgePlatformType
    )

    override fun setBridgeContext(context: IBridgeContext) {
        currentBridgeContext = context
    }

    override fun setProviderFactory(factory: ContextProviderFactory?) = Unit

    protected fun appContext(): Context? = currentBridgeContext?.context

    protected fun ownerActivity(): Activity? = currentBridgeContext?.ownerActivity

    /** Balasan sukses: code 0, msg "ok", data berisi payload opsional. */
    protected fun reply(callback: IDLBridgeMethod.Callback, data: Map<String, Any?>) {
        callback.invoke(mapOf("code" to 0, "msg" to "ok", "data" to data))
    }

    /** Balasan gagal: code non-zero (-1) + msg kanonik untuk dipetakan ke AppError di JS. */
    protected fun fail(callback: IDLBridgeMethod.Callback, msg: String) {
        callback.invoke(mapOf("code" to -1, "msg" to msg))
    }
}
