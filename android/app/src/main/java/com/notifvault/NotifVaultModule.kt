package com.notifvault

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.provider.Settings
import android.util.Base64
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.notifvault.vault.NotificationEntity
import com.notifvault.vault.VaultEventBus
import com.notifvault.vault.VaultRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.util.concurrent.ConcurrentHashMap

/**
 * Small bridge between the TypeScript app and the Kotlin vault.
 * The screens, search, filters and counts live in TypeScript.
 * This module only checks access, reads the saved rows and toggles stars.
 */
class NotifVaultModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val iconCache = ConcurrentHashMap<String, String>()

    override fun getName(): String = NAME

    init {
        VaultEventBus.onChanged = { emitChanged() }
    }

    private fun emitChanged() {
        try {
            if (reactContext.hasActiveReactInstance()) {
                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit(EVENT_CHANGED, null)
            }
        } catch (e: Exception) {
            // The app is not in the foreground. It will reload when it opens again.
        }
    }

    // Required by NativeEventEmitter on the JS side.
    @ReactMethod
    fun addListener(eventName: String) = Unit

    @ReactMethod
    fun removeListeners(count: Int) = Unit

    @ReactMethod
    fun hasNotificationAccess(promise: Promise) {
        val enabled = NotificationManagerCompat.getEnabledListenerPackages(reactContext)
        promise.resolve(enabled.contains(reactContext.packageName))
    }

    @ReactMethod
    fun openNotificationAccessSettings() {
        val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            val activity = reactContext.currentActivity
            if (activity != null) {
                activity.startActivity(intent)
            } else {
                reactContext.startActivity(intent)
            }
        } catch (e: Exception) {
            // Some phones do not have the direct screen. Open the main settings instead.
            reactContext.startActivity(
                Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            )
        }
    }

    @ReactMethod
    fun getNotifications(promise: Promise) {
        scope.launch {
            try {
                val rows = VaultRepository.getAll(reactContext)
                val array = Arguments.createArray()
                rows.forEach { array.pushMap(toMap(it)) }
                promise.resolve(array)
            } catch (e: Exception) {
                promise.reject("E_VAULT_READ", e)
            }
        }
    }

    @ReactMethod
    fun setImportant(id: Double, important: Boolean, promise: Promise) {
        scope.launch {
            try {
                VaultRepository.setImportant(reactContext, id.toLong(), important)
                promise.resolve(null)
            } catch (e: Exception) {
                promise.reject("E_VAULT_WRITE", e)
            }
        }
    }

    /** Returns a small PNG data URI for each package so the app can show real app icons. */
    @ReactMethod
    fun getAppIcons(packages: ReadableArray, promise: Promise) {
        scope.launch {
            try {
                val result = Arguments.createMap()
                for (i in 0 until packages.size()) {
                    val pkg = packages.getString(i) ?: continue
                    val cached = iconCache[pkg]
                    if (cached != null) {
                        result.putString(pkg, cached)
                        continue
                    }
                    val dataUri = loadIcon(pkg)
                    if (dataUri != null) {
                        iconCache[pkg] = dataUri
                        result.putString(pkg, dataUri)
                    }
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("E_VAULT_ICON", e)
            }
        }
    }

    private fun toMap(entity: NotificationEntity): WritableMap = Arguments.createMap().apply {
        putDouble("id", entity.id.toDouble())
        putString("packageName", entity.packageName)
        putString("appLabel", entity.appLabel)
        putString("title", entity.title)
        putString("body", entity.body)
        putDouble("timestamp", entity.timestamp.toDouble())
        putDouble("lastSeen", entity.lastSeen.toDouble())
        putInt("repeatCount", entity.repeatCount)
        putBoolean("important", entity.important)
    }

    private fun loadIcon(pkg: String): String? = try {
        val drawable = reactContext.packageManager.getApplicationIcon(pkg)
        val size = ICON_SIZE_PX
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, size, size)
        drawable.draw(canvas)
        val out = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    } catch (e: Exception) {
        null
    }

    companion object {
        const val NAME = "NotifVault"
        const val EVENT_CHANGED = "NotifVault:changed"
        private const val ICON_SIZE_PX = 96
    }
}
