import { Linking } from 'react-native';
import { StateManager } from './core/StateManager';
import { DeepLinkQueue } from './core/DeepLinkQueue';
import { NativeBridge } from './core/NativeBridge';
import type {
  NotifLinkConfig,
  NotificationData,
  DeepLinkData,
  PermissionStatus,
} from './types';

class NotifLinkManager {
  private stateManager: StateManager;
  private deepLinkQueue: DeepLinkQueue;
  private config: NotifLinkConfig | null = null;
  private isConfigured: boolean = false;

  constructor() {
    this.stateManager = new StateManager();
    this.deepLinkQueue = new DeepLinkQueue();
  }

  public async configure(config: NotifLinkConfig): Promise<void> {
    if (this.isConfigured) {
      console.warn('[NotifLink] Already configured. Ignoring duplicate call.');
      return;
    }

    this.config = config;
    this.isConfigured = true;

    // Set up deep link handler
    if (config.onDeepLink) {
      this.deepLinkQueue.setHandler(config.onDeepLink);
    }

    // Set up Linking listener for deep links
    this.setupDeepLinkListener();

    // Check for initial notification (killed state)
    await this.checkInitialNotification();

    // Check for initial deep link (killed state)
    await this.checkInitialDeepLink();

    // Request permissions if configured
    if (config.notifications?.requestPermissionsOnInit) {
      await this.requestPermissions();
    }
  }

  private setupDeepLinkListener(): void {
    Linking.addEventListener('url', ({ url }) => {
      this.handleDeepLink(url, false);
    });
  }

  private async checkInitialNotification(): Promise<void> {
    try {
      const notification = await NativeBridge.getInitialNotification();

      if (notification && this.config?.onNotificationOpened) {
        this.config.onNotificationOpened(notification);

        // If notification has a deep link, handle it
        if (notification.deepLink) {
          this.handleDeepLink(notification.deepLink, true);
        }
      }
    } catch (error) {
      console.error('[NotifLink] Error checking initial notification:', error);
    }
  }

  private async checkInitialDeepLink(): Promise<void> {
    try {
      const url = await NativeBridge.getInitialLink();

      if (url) {
        this.handleDeepLink(url, false);
      }
    } catch (error) {
      console.error('[NotifLink] Error checking initial deep link:', error);
    }
  }

  private handleDeepLink(url: string, fromNotification: boolean): void {
    const deepLinkData: DeepLinkData = {
      url,
      fromNotification,
    };

    this.deepLinkQueue.enqueue(deepLinkData);
  }

  public async requestPermissions(): Promise<boolean> {
    try {
      return await NativeBridge.requestPermissions();
    } catch (error) {
      console.error('[NotifLink] Error requesting permissions:', error);
      return false;
    }
  }

  public async showLocalNotification(
    notification: NotificationData
  ): Promise<void> {
    try {
      await NativeBridge.showLocalNotification(notification);
    } catch (error) {
      console.error('[NotifLink] Error showing local notification:', error);
      throw error;
    }
  }

  public onDeepLink(handler: (link: DeepLinkData) => void): () => void {
    this.deepLinkQueue.setHandler(handler);

    // Return unsubscribe function
    return () => {
      this.deepLinkQueue.setHandler(() => {});
    };
  }

  public destroy(): void {
    this.stateManager.destroy();
    this.deepLinkQueue.clear();
    this.isConfigured = false;
  }
}

// Export singleton instance
const NotifLink = new NotifLinkManager();

export default NotifLink;

// Export types
export type {
  NotifLinkConfig,
  NotificationData,
  DeepLinkData,
  PermissionStatus,
};
export { AppState } from './types';
