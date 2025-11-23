import Foundation
import UserNotifications

@objc(NotifLink)
public class NotifLink: NSObject {
  
  private static var initialNotification: [String: Any]?
  private static var initialLink: String?
  private static var hasConsumedInitialNotification = false
  private static var hasConsumedInitialLink = false

  @objc
  public static func requiresMainQueueSetup() -> Bool {
    return false
  }

  // Store initial notification when app launches from killed state
  @objc
  public static func setInitialNotification(_ notification: [String: Any]) {
    if !hasConsumedInitialNotification {
      initialNotification = notification
    }
  }

  // Store initial deep link when app launches from killed state
  @objc
  public static func setInitialLink(_ url: String) {
    if !hasConsumedInitialLink {
      initialLink = url
    }
  }

  @objc(multiply:withB:withResolver:withRejecter:)
  public func multiply(a: Float, b: Float, resolve:RCTPromiseResolveBlock,reject:RCTPromiseRejectBlock) -> Void {
    resolve(a*b)
  }

  @objc(getInitialNotification:withRejecter:)
  public func getInitialNotification(resolve:RCTPromiseResolveBlock,reject:RCTPromiseRejectBlock) -> Void {
    if let notification = NotifLink.initialNotification {
      NotifLink.hasConsumedInitialNotification = true
      resolve(notification)
    } else {
      resolve(nil)
    }
  }

  @objc(getInitialLink:withRejecter:)
  public func getInitialLink(resolve:RCTPromiseResolveBlock,reject:RCTPromiseRejectBlock) -> Void {
    if let link = NotifLink.initialLink {
      NotifLink.hasConsumedInitialLink = true
      resolve(link)
    } else {
      resolve(nil)
    }
  }

  @objc(requestPermissions:withRejecter:)
  public func requestPermissions(resolve:@escaping RCTPromiseResolveBlock,reject:@escaping RCTPromiseRejectBlock) -> Void {
    UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
      if let error = error {
        reject("PERMISSION_ERROR", error.localizedDescription, error)
      } else {
        resolve(granted)
      }
    }
  }

  @objc(showLocalNotification:withResolver:withRejecter:)
  public func showLocalNotification(notification: [String: Any], resolve:@escaping RCTPromiseResolveBlock,reject:@escaping RCTPromiseRejectBlock) -> Void {
    let content = UNMutableNotificationContent()
    
    if let title = notification["title"] as? String {
      content.title = title
    }
    
    if let body = notification["body"] as? String {
      content.body = body
    }
    
    if let data = notification["data"] as? [String: Any] {
      content.userInfo = data
    }
    
    if let deepLink = notification["deepLink"] as? String {
      content.userInfo["deepLink"] = deepLink
    }
    
    let request = UNNotificationRequest(
      identifier: UUID().uuidString,
      content: content,
      trigger: nil
    )
    
    UNUserNotificationCenter.current().add(request) { error in
      if let error = error {
        reject("NOTIFICATION_ERROR", error.localizedDescription, error)
      } else {
        resolve(nil)
      }
    }
  }
}

