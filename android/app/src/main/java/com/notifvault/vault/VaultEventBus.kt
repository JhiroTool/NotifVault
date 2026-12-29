package com.notifvault.vault

import android.os.Handler
import android.os.Looper

/** Tells the open app "the vault changed" so the screens can reload. */
object VaultEventBus {

    @Volatile
    var onChanged: (() -> Unit)? = null

    fun notifyChanged() {
        val listener = onChanged ?: return
        Handler(Looper.getMainLooper()).post { listener() }
    }
}
