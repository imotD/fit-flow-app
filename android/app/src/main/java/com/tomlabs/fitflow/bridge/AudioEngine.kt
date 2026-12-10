// Fit Flow — SoundPool singleton + AudioFocus helper (PBI-0.3 Bagian B)
package com.tomlabs.fitflow.bridge

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.SoundPool
import java.util.concurrent.ConcurrentHashMap

/**
 * Engine audio ringan: SoundPool USAGE_MEDIA/CONTENT_TYPE_SONIFICATION,
 * tidak memegang fokus permanen agar musik eksternal tidak terputus.
 */
@Suppress("DEPRECATION") // requestAudioFocus legacy: minSdk 24, perilaku sama di API 26+
object AudioEngine {

    private const val MAX_STREAMS = 4
    private const val SOUND_PRIORITY = 1
    private const val PLAYBACK_RATE_NORMAL = 1.0f

    private var soundPool: SoundPool? = null
    private val soundIds = ConcurrentHashMap<String, Int>()
    private val focusListener = AudioManager.OnAudioFocusChangeListener { }

    /** @return daftar asset yang gagal dimuat, atau null bila SoundPool gagal init. */
    fun preload(context: Context, assets: List<String>): List<String>? {
        val pool = ensurePool(context) ?: return null
        return assets.filter { path -> loadOne(pool, context, path) == null }
    }

    fun play(context: Context, soundId: String, volume: Float): Boolean {
        val id = soundIds[soundId] ?: return false
        ensurePool(context)?.play(id, volume, volume, SOUND_PRIORITY, 0, PLAYBACK_RATE_NORMAL)
        return true
    }

    /** Minta fokus MAY_DUCK singkat lalu langsung dilepas (phase 'transition'). */
    fun requestTransientFocus(context: Context) {
        val audioManager = audioManager(context) ?: return
        val granted = audioManager.requestAudioFocus(
            focusListener,
            AudioManager.STREAM_MUSIC,
            AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK
        )
        if (granted == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            audioManager.abandonAudioFocus(focusListener)
        }
    }

    /** Pastikan tidak memegang fokus (phase 'active'/'idle'). */
    fun abandonFocus(context: Context) {
        audioManager(context)?.abandonAudioFocus(focusListener)
    }

    fun release() {
        soundPool?.release()
        soundPool = null
        soundIds.clear()
    }

    private fun ensurePool(context: Context): SoundPool? {
        soundPool?.let { return it }
        return try {
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            SoundPool.Builder()
                .setAudioAttributes(attrs)
                .setMaxStreams(MAX_STREAMS)
                .build()
                .also { pool ->
                    pool.setOnLoadCompleteListener { _, _, _ -> /* async load */ }
                    soundPool = pool
                }
        } catch (e: Throwable) {
            null
        }
    }

    private fun loadOne(pool: SoundPool, context: Context, path: String): Int? {
        return try {
            context.assets.openFd(path).use { afd ->
                val id = pool.load(afd, SOUND_PRIORITY)
                soundIds[path] = id
                id
            }
        } catch (e: Throwable) {
            null
        }
    }

    private fun audioManager(context: Context): AudioManager? =
        context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
}
