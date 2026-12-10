// Fit Flow — Host Application (adaptasi template Sparkling 2.0.1, PBI-0.3 Bagian A)
package com.tomlabs.fitflow

import android.app.Application
import com.facebook.drawee.backends.pipeline.Fresco
import com.facebook.imagepipeline.core.ImagePipelineConfig
import com.facebook.imagepipeline.memory.PoolConfig
import com.facebook.imagepipeline.memory.PoolFactory
import com.tomlabs.fitflow.bridge.AudioPreloadMethod
import com.tomlabs.fitflow.bridge.AudioPhaseMethod
import com.tomlabs.fitflow.bridge.AudioPlayMethod
import com.tomlabs.fitflow.bridge.StorageExportMethod
import com.tomlabs.fitflow.bridge.StorageGetAllKeysMethod
import com.tomlabs.fitflow.bridge.StorageGetMethod
import com.tomlabs.fitflow.bridge.StorageImportMethod
import com.tomlabs.fitflow.bridge.StorageRemoveMethod
import com.tomlabs.fitflow.bridge.StorageSetMethod
import com.tomlabs.fitflow.bridge.WakeLockMethod
import com.tiktok.sparkling.hybridkit.HybridKit
import com.tiktok.sparkling.hybridkit.config.BaseInfoConfig
import com.tiktok.sparkling.hybridkit.config.SparklingHybridConfig
import com.tiktok.sparkling.hybridkit.config.SparklingLynxConfig
import com.tiktok.sparkling.method.registry.core.SparklingBridgeManager
import com.tiktok.sparkling.method.router.close.RouterCloseMethod
import com.tiktok.sparkling.method.router.open.RouterOpenMethod
import com.tiktok.sparkling.method.router.utils.RouterProvider

class SparklingApplication : Application() {

    override fun onCreate() {
        super.onCreate()
        initFresco()
        initHybridKit()
        initBridgeMethods()
    }

    private fun initFresco() {
        val factory = PoolFactory(PoolConfig.newBuilder().build())
        val builder = ImagePipelineConfig.newBuilder(applicationContext).setPoolFactory(factory)
        Fresco.initialize(applicationContext, builder.build())
    }

    private fun initHybridKit() {
        HybridKit.init(this)
        val baseInfoConfig = BaseInfoConfig(isDebug = BuildConfig.DEBUG)
        val lynxConfig = SparklingLynxConfig.build(this) {
            setTemplateProvider(BuiltinTemplateProvider(this@SparklingApplication))
        }
        val hybridConfig = SparklingHybridConfig.build(baseInfoConfig) {
            setLynxConfig(lynxConfig)
        }
        HybridKit.setHybridConfig(hybridConfig, this)
        HybridKit.initLynxKit()
    }

    /** Router bawaan Sparkling + 3 modul native Fit Flow (PBI-0.3 Bagian B). */
    private fun initBridgeMethods() {
        SparklingBridgeManager.registerIDLMethod(RouterOpenMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(RouterCloseMethod::class.java)
        RouterProvider.hostRouterDepend = SparklingHostRouterDepend()

        SparklingBridgeManager.registerIDLMethod(WakeLockMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(AudioPreloadMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(AudioPlayMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(AudioPhaseMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageGetMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageSetMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageRemoveMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageGetAllKeysMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageExportMethod::class.java)
        SparklingBridgeManager.registerIDLMethod(StorageImportMethod::class.java)
    }
}
