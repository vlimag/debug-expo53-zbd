The ZEBEDEE App is a Bitcoin/Lightning gaming wallet + offerwall focused on user experience. It interfaces with the ZEBEDEE Internal APIs to make charges/requests/payments/withdrawals whilst also integrating with offer providers such as Adjoe, Gokart, Adgate etc.. The App is available for iOS and Android as it is built with React Native.

# Development

For iOS development you will need a `macOS` machine and have the latest XCode installed. For Android development you need to install `Android Studio`.

Before starting make sure you have Node.js version **^22**.

Install dependencies with `yarn` (not `npm i`) - As sometimes it is used `expo-cli` to install dependencies (`expo install dependencie-name`), which has `yarn` as default package manager. Therefore there is a `yarn.lock` file to define our dependency versions.

To start the React Native bundler run `yarn start`. To start the iOS app, you can run `yarn ios`. To start the Android app you can run `yarn android:demo`.

# Versioning

_Version management is currently managed by CICD - Gitlab_

Basically, all Apps and Packages follow the same branches and versioning, based on the app version.
The app version is defined based on the following strategy:

Major: Incresed when we add breaking changes to the app
Minor: Increased when we add new native changes (libraries that requires native changes; Changes on app.json, app.config.js, eas.json) or when we add new features to the app.
Patch: Design improvements / bug fixes

_Where, considering the version 4.5.6, 4 is the Major, 5 is the Minor, 6 is the patch._

# Debug

We use `react-native-debugger`. Click [HERE](https://github.com/jhen0409/react-native-debugger) and follow instructions to install on your machine.

After installing, turn on JS Debug Remotely. Run `yarn debug`.

## Profiling

- Using [Why did you render](https://github.com/welldone-software/why-did-you-render) render tool

In order to debug re-rendering of components on terminal, we need to set some environment variables on `.env` file when running locally:

```
WDYR_SHOULD_DEBUG_INDIVIDUAL=true
WDYR_SHOULD_DEBUG_ALL=true
```

- `WDYR_SHOULD_DEBUG_INDIVIDUAL`: would trigger individual component monitoring
- `WDYR_SHOULD_DEBUG_ALL`: would trigger all components monitoring

In order to enable monitoring on individual components, we need to set the following statement:

`if (process.env.WDYR_SHOULD_DEBUG_INDIVIDUAL) HomeScreen.whyDidYouRender = true;`

*Please refer to `screens/wallet` for an example.*

## Debug API Requests

The same way we set environment variables for checking component rendering, we can setup an environment variable for logging out ZBD API requests:

```
DEBUG_ZBD_API_REQUESTS=true
```

This is helpful for identifying loops / unnecesary re-rendering

## Debugging Analytics Events (looking for loops / unnecessary rendering)

Last but not least, we can log events being triggered to specific targets:

```
DEBUG_ZBD_ANALYTICS_EVENTS=true
```

# OTA (over the air) Updates

Building our react-native client in Expo, allows us to use a whole bunch of neat expo features, tools and conventions - including Over The Air (OTA) Updates. OTA updates allow us to push new features to existing clients without having to publish a new build to the App Stores. The only time a new feature release requires a new build in the stores, is when the new feature requires a library change. OTA updates can only push javascript updates - no native code changes. If one attempted to push an OTA update with native changes, it would result in breaking existing clients (which would not have the required code).

What are native changes?: If we add libraries that require native changes on IOS or Android project, we should generate a new build, because that changes won't apply, and we could crash the current running app.

Therefore, Expo, in their infinite wisdom, allows us to set a release-channel, runtimeVersion and buildNumber, enabling us to lock down OTA updates to:

- specific channels, which we use for environments - (beta, production)
- compatible runtimeVersions, which establish with the Major.Minor parts of our architecture version

## Checking the updates

Currently, the verification for new updates is made as soon as the app launches.
Therefore, we need to hard close and open the app to update it.

# Feature Flags

In order to enable / disable features on ZBD Clients, instead of commenting out the feature on all the systems / services and deploying again (which could lend to async errors (features diabled on front end but not back end or vice versa)), we make use of [Unleash](https://www.getunleash.io/).

## Unleash Service

There is a service we can use to check if toggles are enabled. eg:

```javascript
isToggleEnabled('some_feature_flag')
```

Which will return `true` or `false` and then we can furthe handle the UI.

As guidelines, we should set the `toggle_name` as constants on `constants/unleash.js`

# Event Tracking

we trigger events to Mixpanel, Firebase, Appsflyer, NR, depending on the purpose of the event

## Triggering events

All event emitters are stored in `src/analytics/mixpanel/events.js` file. You can use `createEventEmitter` function from mixpanel service to register a new event.

```
export const trackSignUp = createEventEmitter<{
  signUpDateTime: string,
  signUpMethod: AuthMethod,
}>('sign_up');
```

`createEventEmitter` accepts the event name as an argument. You can use the benefits of Flow generics to specify event properties.

After setting up the event (eg `trackSignUp`) we can call that function with required props along with an
additional prop that will tell the function where that event should be forwarded to.
This property is called `analyticsTargets`. So if we are sending it to firebase and appsflyer we gotta specify, otherwise
the default is to send only to mixpanel


```
trackSignUp({
  analyticsTargets: [EventProviders.Firebase, EventProviders.Appsflyer]
})
```

## State Management

### Using Selectors

We use [reselect](https://github.com/reduxjs/reselect) library for memoizing & reusing state selections.

```
// selectors/account.js
import { createSelector } from 'reselect';

export const selectAccount = state => state.account;

export const selectAccountUserId = createSelector(
  selectAccount,
  account => account.data.id
);

```

```
// containers/ExampleContainer.js
import { createStructuredSelector } from 'reselect';

import { selectAccountUserId } from '../selectors/account.js';

const mapStateToProps = createStructuredSelector({
  userId: selectAccountUserId
});

const mapDispatch = {
  exampleAction
}

// ...

```

# Testing

In order to avoid bugs in production a set of defined tests is required:

## Guidelines

- testID naming convention

In regards to `testID`, we should follow the convention: `TopComponentName-ComponentName-TestIDName`

So, for example, an input field on the form login screen would be:
`LoginForm-TextInput-LoginFormScreen-TextInput-Email`

## Running Appium Tests in Local Environment or BrowserStack Platform

Our E2E suite uses Appium + WebdriverIO managed from BrowserStack when running on the cloud

### Initial step to run in: Build APK
We are using QA Build in `voltorb` environment.
So please make sure we have those conditions in `env.ts` file.
~Production env builds wont have email verification or attestation bypassed.~

```bash
./e2e-build-apk.sh
```

~Tip: in order to better debug, we can run `./e2e-build-debug-apk.sh`~

If we are using debug mode when running e2e, we gotta be closing warning during execution,
otherwise e2e driver might click in wrong UI.

### Steps to run E2E in local env:

- Configuring local config file

In `e2e/configs/android.local.rdc.conf.ts` there are some values we gotta replace with
our local device attached on USB.

So considering we have the device attached, lets go ahead and run:

```
adb devices -l
```

this will return a response such as:

```
ZF524Q6NZC             device usb:34603008X product:fogos_gn model:moto_g34_5G device:fogos transport_id:28
```

In `android.local.config` file:

1) the first value `ZF524Q6NZC` we gotta add to `appium:udid`

2) `model` (in this case `moto_g34_5g`) we add to `appium:deviceName`

3) Lastly, to fill up `appium:platformVersion` we gotta run:

```
adb -s ZF524Q6NZC shell getprop ro.build.version.release
```
and set the return value there in the file, eg `14`

~Make sure you set the build in `appium:app` to `release` or `debug` depending on what version you are testing~

### Running the test

With the device attached, considering we are inside `e2e` folder in terminal,
lets go ahead and install dependencies

```
yarn
```

Now we should be able to run the test:

```
android.local.rdc
```

### Steps to run E2E in remote (Browser Stack):

In this flow we gotta have the built in `release` mode.

- Environment Variables
If we are running the test in remote, we gotta setup BrowserStack environment variables 
in `.env` file.

Please look that up in 1password. Look for BrowserStack in clients vault.

```
  BROWSERSTACK_USERNAME=<user_id>
  BROWSERSTACK_ACCESS_KEY=<api_token>
```

- Upload to remote
We gotta now upload the new build to BrowserStack and reference the 
uploaded build on code. Thats all done by running
```bash
./submit-apk.sh
```

- Run Test
Now that we have set the environment, we should be able to run the tests in remote.

First install `e2e` dependencies

```
yarn
```

```bash
yarn android.remote.rdc
```

Of we want to simulate pipeline we gotta run:
```bash
./e2e-build-and-test.sh
```