import AppLovinMAX from 'react-native-applovin-max';

// Constants
import { CONFIG_ENV } from '../config/env';

// Actions
import { setAppLovinCountry } from '../actions/app-setting';
// Store
import { store } from '../store';

export const initAppLovin = async () => {
  if (!AppLovinMAX) return;

  try {
    const configuration = await AppLovinMAX.initialize(CONFIG_ENV.APPLOVIN_SDK_KEY);
    console.log(`Applovin SDK Initialized in ${configuration?.countryCode}`);
    store.dispatch(setAppLovinCountry(configuration?.countryCode)); // Uncomment for debugging
    // AppLovinMAX.showMediationDebugger();
  } catch (error) {
    console.log('Failed to init AppLovin!', error);
  }
};
