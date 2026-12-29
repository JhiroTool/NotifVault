package com.notifvault.vault

import android.app.Notification
import android.os.Bundle
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log

/**
 * Listens for posted notifications and hands them to [VaultRepository].
 * Android only binds this service after the user grants notification access.
 */
class VaultListenerService : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        if (sbn == null) return
        try {
            val notification = sbn.notification ?: return

            // Never save our own notifications.
            if (sbn.packageName == packageName) return

            // Group summary rows only say "3 new messages". The real ones arrive on their own.
            if (notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

            val extras = notification.extras ?: Bundle()
            val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim().orEmpty()
            val body = extractBody(extras)
            if (title.isBlank() && body.isBlank()) return

            val label = appLabel(sbn.packageName)
            VaultRepository.save(
                context = applicationContext,
                packageName = sbn.packageName,
                appLabel = label,
                title = title.ifBlank { label },
                body = body.take(MAX_BODY_CHARS),
                postedAt = sbn.postTime,
            )
        } catch (e: Exception) {
            // A broken notification from another app must never crash the listener.
            Log.w(TAG, "Could not save notification", e)
        }
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification?) {
        // Do nothing on purpose. Saved notifications stay in the vault
        // after the user clears or dismisses them from the shade.
    }

    @Suppress("DEPRECATION")
    private fun extractBody(extras: Bundle): String {
        val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()?.trim()
        if (!bigText.isNullOrEmpty()) return bigText

        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()?.trim()
        if (!text.isNullOrEmpty()) return text

        val lines = extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)
            ?.mapNotNull { it?.toString()?.trim() }
            ?.filter { it.isNotEmpty() }
        if (!lines.isNullOrEmpty()) return lines.joinToString("\n")

        // Messaging style (chat apps): join the message texts.
        val messages = extras.getParcelableArray(Notification.EXTRA_MESSAGES)
        val joined = messages
            ?.mapNotNull { item ->
                val bundle = item as? Bundle ?: return@mapNotNull null
                bundle.getCharSequence("text")?.toString()?.trim()
            }
            ?.filter { it.isNotEmpty() }
            ?.joinToString("\n")
        return joined.orEmpty()
    }

    private fun appLabel(pkg: String): String = try {
        val pm = packageManager
        pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
    } catch (e: Exception) {
        pkg
    }

    companion object {
        private const val TAG = "NotifVaultService"
        private const val MAX_BODY_CHARS = 2000
    }
}
