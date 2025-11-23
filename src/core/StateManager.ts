import { AppState as RNAppState, type AppStateStatus } from 'react-native';
import { AppState } from '../types';

export class StateManager {
  private currentState: AppState = AppState.ACTIVE;
  private listeners: Set<(state: AppState) => void> = new Set();
  private isBooting: boolean = true;
  private appStateSubscription: any = null;

  constructor() {
    this.initialize();
  }

  private initialize() {
    this.appStateSubscription = RNAppState.addEventListener(
      'change',
      this.handleAppStateChange
    );

    // Mark as not booting after a short delay
    setTimeout(() => {
      this.isBooting = false;
    }, 500);
  }

  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    const mappedState = this.mapAppState(nextAppState);

    if (mappedState !== this.currentState) {
      this.currentState = mappedState;
      this.notifyListeners(mappedState);
    }
  };

  private mapAppState(state: AppStateStatus): AppState {
    switch (state) {
      case 'active':
        return AppState.ACTIVE;
      case 'background':
        return AppState.BACKGROUND;
      case 'inactive':
        return AppState.INACTIVE;
      default:
        return AppState.ACTIVE;
    }
  }

  private notifyListeners(state: AppState) {
    this.listeners.forEach((listener) => listener(state));
  }

  public getCurrentState(): AppState {
    return this.currentState;
  }

  public isAppBooting(): boolean {
    return this.isBooting;
  }

  public addListener(listener: (state: AppState) => void): () => void {
    this.listeners.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  public destroy() {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
    this.listeners.clear();
  }
}
