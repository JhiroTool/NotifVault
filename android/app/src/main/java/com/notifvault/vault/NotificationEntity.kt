package com.notifvault.vault

import androidx.room.Entity
import androidx.room.PrimaryKey

/**
 * One saved notification. Repeat notifications with the same app, title and body
 * are folded into one row: [repeatCount] goes up and [lastSeen] moves forward.
 */
@Entity(tableName = "notifications")
data class NotificationEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val packageName: String,
    val appLabel: String,
    val title: String,
    val body: String,
    /** When this notification was first seen. */
    val timestamp: Long,
    /** When this notification (or its latest repeat) was last seen. */
    val lastSeen: Long,
    val repeatCount: Int,
    val important: Boolean = false,
)
