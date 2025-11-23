export interface NotificationData {
  title?: string;
  body?: string;
  data?: Record<string, any>;
  deepLink?: string;
}

export interface DeepLinkData {
  url: string;
  fromNotification: boolean;
}

export interface NotifLinkConfig {
  deepLinks?: {
    scheme?: string;
    prefixes?: string[];
  };
  notifications?: {
    requestPermissionsOnInit?: boolean;
  };
  onNotificationOpened?: (notification: NotificationData) => void;
  onDeepLink?: (deepLink: DeepLinkData) => void;
}

export interface PermissionStatus {
  granted: boolean;
  canRequest: boolean;
}

export enum AppState {
  ACTIVE = 'active',
  BACKGROUND = 'background',
  INACTIVE = 'inactive',
  KILLED = 'killed',
}
