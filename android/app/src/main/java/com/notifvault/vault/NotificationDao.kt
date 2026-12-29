package com.notifvault.vault

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update

@Dao
interface NotificationDao {

    @Query("SELECT * FROM notifications ORDER BY lastSeen DESC, id DESC")
    fun getAll(): List<NotificationEntity>

    @Query(
        "SELECT * FROM notifications " +
            "WHERE packageName = :packageName AND title = :title AND body = :body " +
            "AND lastSeen >= :since " +
            "ORDER BY lastSeen DESC, id DESC LIMIT 1"
    )
    fun findRepeat(packageName: String, title: String, body: String, since: Long): NotificationEntity?

    @Insert
    fun insert(entity: NotificationEntity): Long

    @Update
    fun update(entity: NotificationEntity)

    @Query("UPDATE notifications SET important = :important WHERE id = :id")
    fun setImportant(id: Long, important: Boolean)
}
