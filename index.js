/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// import messaging from '@react-native-firebase/messaging';
import { registerRootComponent } from 'expo';
import 'react-native-gesture-handler';

// Main App

// Profiler
import { View, Text } from 'react-native';
// import './wdyr';

// Utils
// import { setAppWokeUpFromPn } from './src/utils/push-notifications';

// Components

// Handle background push notifications
// messaging().setBackgroundMessageHandler(async (remoteMessage) => {
//   console.log('Message handled in the background!', remoteMessage);
//   setAppWokeUpFromPn();

//   // Prevent unnecessary wake-ups
//   return;
// });

registerRootComponent(() => (
  <View>
    <Text>a</Text>
    <Text>a</Text>
    <Text>a</Text>
    <Text>a</Text>
  </View>
));
