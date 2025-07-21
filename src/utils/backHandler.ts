import { BackHandler, BackPressEventName, NativeEventSubscription } from 'react-native';

export const backHandler = {
  addEventListener: (
    eventName: BackPressEventName,
    handler: () => boolean | null | undefined
  ): NativeEventSubscription => BackHandler.addEventListener(eventName, handler),
  removeEventListener: (eventName: BackPressEventName, handler: () => boolean | null | undefined) => {
    const subscription = BackHandler.addEventListener(eventName, handler);
    if (subscription && typeof subscription.remove === 'function') {
      return subscription.remove();
    }
    // Fallback for older React Native versions
    if (BackHandler.removeEventListener && typeof BackHandler.removeEventListener === 'function') {
      return BackHandler.removeEventListener(eventName, handler);
    }
  },
};
