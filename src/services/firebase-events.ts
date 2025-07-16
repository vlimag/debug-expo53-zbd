import analytics from '@react-native-firebase/analytics';

export const sendCustomFirebaseEvent = async (eventName, params) => await analytics().logEvent(eventName, params);
