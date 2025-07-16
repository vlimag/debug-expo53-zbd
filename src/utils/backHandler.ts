import { BackHandler, BackPressEventName, NativeEventSubscription } from 'react-native';

export const backHandler = {
  addEventListener: (
    eventName: BackPressEventName,
    handler: () => boolean | null | undefined
  ): NativeEventSubscription => BackHandler.addEventListener(eventName, handler),
  removeEventListener: (eventName: BackPressEventName, handler: () => boolean | null | undefined) =>
    BackHandler.removeEventListener(eventName, handler),
};
