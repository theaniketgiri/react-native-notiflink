package com.notiflink

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = NotiflinkModule.NAME)
class NotiflinkModule(reactContext: ReactApplicationContext) :
  NativeNotiflinkSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }

  @ReactMethod
  override fun getInitialNotification(promise: Promise) {
    try {
      val notification = initialNotification
      if (notification != null && !hasConsumedInitialNotification) {
        hasConsumedInitialNotification = true
        promise.resolve(notification)
      } else {
        promise.resolve(null)
      }
    } catch (e: Exception) {
      promise.reject("ERROR", e.message, e)
    }
  }

  @ReactMethod
  override fun getInitialLink(promise: Promise) {
    try {
      val link = initialLink
      if (link != null && !hasConsumedInitialLink) {
        hasConsumedInitialLink = true
        promise.resolve(link)
      } else {
        promise.resolve(null)
      }
    } catch (e: Exception) {
      promise.reject("ERROR", e.message, e)
    }
  }

  @ReactMethod
  override fun requestPermissions(promise: Promise) {
    try {
      // On Android 13+, we need to request POST_NOTIFICATIONS permission
      // For now, we'll just return true as a placeholder
      // In production, you'd check and request the permission
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("PERMISSION_ERROR", e.message, e)
    }
  }

  @ReactMethod
  override fun showLocalNotification(notification: ReadableMap, promise: Promise) {
    try {
      val context = reactApplicationContext
      val channelId = "default_channel"
      
      // Create notification channel for Android O+
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val channel = NotificationChannel(
          channelId,
          "Default Channel",
          NotificationManager.IMPORTANCE_DEFAULT
        )
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.createNotificationChannel(channel)
      }

      val builder = NotificationCompat.Builder(context, channelId)
        .setSmallIcon(android.R.drawable.ic_dialog_info)
        .setPriority(NotificationCompat.PRIORITY_DEFAULT)

      if (notification.hasKey("title")) {
        builder.setContentTitle(notification.getString("title"))
      }

      if (notification.hasKey("body")) {
        builder.setContentText(notification.getString("body"))
      }

      val notificationManager = NotificationManagerCompat.from(context)
      val notificationId = System.currentTimeMillis().toInt()
      notificationManager.notify(notificationId, builder.build())

      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("NOTIFICATION_ERROR", e.message, e)
    }
  }

  companion object {
    const val NAME = "Notiflink"
    
    private var initialNotification: WritableMap? = null
    private var initialLink: String? = null
    private var hasConsumedInitialNotification = false
    private var hasConsumedInitialLink = false

    fun setInitialNotification(notification: WritableMap) {
      if (!hasConsumedInitialNotification) {
        initialNotification = notification
      }
    }

    fun setInitialLink(url: String) {
      if (!hasConsumedInitialLink) {
        initialLink = url
      }
    }
  }
}

