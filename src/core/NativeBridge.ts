import { NativeModules } from 'react-native';
import type { NotificationData } from '../types';

const LINKING_ERROR =
  `The package 'react-native-notiflink' doesn't seem to be linked. Make sure: \n\n` +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

const NotifLink = NativeModules.NotifLink
  ? NativeModules.NotifLink
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

export class NativeBridge {
  static async getInitialNotification(): Promise<NotificationData | null> {
    try {
      const result = await NotifLink.getInitialNotification();
      return result || null;
    } catch (error) {
      console.error('[NotifLink] Failed to get initial notification:', error);
      return null;
    }
  }

  static async getInitialLink(): Promise<string | null> {
    try {
      const result = await NotifLink.getInitialLink();
      return result || null;
    } catch (error) {
      console.error('[NotifLink] Failed to get initial link:', error);
      return null;
    }
  }

  static async requestPermissions(): Promise<boolean> {
    try {
      const result = await NotifLink.requestPermissions();
      return result === true;
    } catch (error) {
      console.error('[NotifLink] Failed to request permissions:', error);
      return false;
    }
  }

  static async showLocalNotification(
    notification: NotificationData
  ): Promise<void> {
    try {
      await NotifLink.showLocalNotification(notification);
    } catch (error) {
      console.error('[NotifLink] Failed to show local notification:', error);
      throw error;
    }
  }
}
