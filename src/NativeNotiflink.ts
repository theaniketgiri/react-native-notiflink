import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  multiply(a: number, b: number): number;
  getInitialNotification(): Promise<Object | null>;
  getInitialLink(): Promise<string | null>;
  requestPermissions(): Promise<boolean>;
  showLocalNotification(notification: Object): Promise<void>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('Notiflink');
