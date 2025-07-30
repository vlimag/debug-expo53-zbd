/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// import messaging from '@react-native-firebase/messaging';
// import * as Sentry from '@sentry/react-native';
import { registerRootComponent } from 'expo';
import 'react-native-gesture-handler';

// Main App
// import App from './App';

// Profiler
// import './wdyr';

// Utils
import { Text, View } from 'react-native';
// import { setAppWokeUpFromPn } from './src/utils/push-notifications';

// Components

// Handle background push notifications
// messaging().setBackgroundMessageHandler(async (remoteMessage) => {
//   console.log('Message handled in the background!', remoteMessage);
//   setAppWokeUpFromPn();

//   // Prevent unnecessary wake-ups
//   return;
// });

// Wrap **first**, then register
// const Root = Sentry.wrap(App);
registerRootComponent(() => (
  <View>
    <Text>AAAAAAA</Text>
    <Text>AAAAAAA</Text>
    <Text>AAAAAAA</Text>
    <Text>AAAAAAA</Text>
  </View>
));
