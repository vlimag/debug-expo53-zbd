import { Platform, NativeModules } from 'react-native';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { PLATFORM_IOS } from '../constants/platform';

let _deviceLanguage: null | string | undefined;

export const getDeviceLanguage = () => {
  // if its undefined then try to get the language
  if (_deviceLanguage === undefined) {
    try {
      _deviceLanguage =
        Platform.OS === PLATFORM_IOS
          ? NativeModules.SettingsManager.settings.AppleLocale ||
            NativeModules.SettingsManager.settings.AppleLanguages[0] // iOS 13
          : NativeModules.I18nManager.localeIdentifier;

      // set to null if the getters above are undefined
      if (_deviceLanguage === undefined) {
        _deviceLanguage = null;
        // we need to know about this case should it happen
        newRelicLog({
          message: 'getDeviceLanguage() returning undefined',
          eventName: 'app_device_language_undefined',
        });
      }
    } catch (err) {
      // set to null if it fails
      _deviceLanguage = null;
      newRelicLog({
        message: 'Failed to get device language',
        eventName: 'app_device_language_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
    }
  }

  return _deviceLanguage;
};

getDeviceLanguage();
