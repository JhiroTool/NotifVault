package com.notifvault.vault

import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * Writes and reads the notification vault. All storage is local (Room / SQLite).
 * Nothing is sent off the device.
 */
object VaultRepository {

    /** Repeats of the same notification inside this window are folded into one row. */
    const val REPEAT_WINDOW_MS = 6 * 60 * 60 * 1000L

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    /**
     * Save one incoming notification.
     * If the same app sent the same title and body within [REPEAT_WINDOW_MS],
     * the existing row is updated and its repeat count is raised.
     */
    fun save(
        context: Context,
        packageName: String,
        appLabel: String,
        title: String,
        body: String,
        postedAt: Long,
    ) {
        scope.launch {
            val dao = VaultDatabase.get(context).notificationDao()
            val now = System.currentTimeMillis()
            val firstSeen = if (postedAt in 1..now) postedAt else now
            val existing = dao.findRepeat(packageName, title, body, now - REPEAT_WINDOW_MS)
            if (existing != null) {
                dao.update(
                    existing.copy(
                        lastSeen = now,
                        repeatCount = existing.repeatCount + 1,
                    ),
                )
            } else {
                dao.insert(
                    NotificationEntity(
                        packageName = packageName,
                        appLabel = appLabel,
                        title = title,
                        body = body,
                        timestamp = firstSeen,
                        lastSeen = now,
                        repeatCount = 1,
                        important = false,
                    ),
                )
            }
            VaultEventBus.notifyChanged()
        }
    }

    suspend fun getAll(context: Context): List<NotificationEntity> =
        VaultDatabase.get(context).notificationDao().getAll()

    suspend fun setImportant(context: Context, id: Long, important: Boolean) {
        VaultDatabase.get(context).notificationDao().setImportant(id, important)
        VaultEventBus.notifyChanged()
    }
}
