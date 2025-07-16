import React, { useEffect } from 'react';
import { MCOfferwallSDK, MCOfferwallView } from 'mychips-react-sdk';
import { useSelector } from 'react-redux';

// Constants
import { View } from 'react-native';
import { CONFIG_ENV } from '../config/env';
import { ICONS } from '../constants/icons';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Components
import { TopPadding } from '../components/atoms/top-padding';
import { NavBarContainer } from '../containers/nav-bar';

// Utils
import { goBack } from '../router/navigation-service';

// MyChips by MAF
export const MyChipsScreen = () => {
  const userId = useSelector(selectAccountUserId);

  useEffect(() => {
    if (userId) {
      MCOfferwallSDK.init(CONFIG_ENV.MYCHIPS_API_KEY);
      MCOfferwallSDK.setUserId(userId);
    }
  }, [userId]);

  const navbarProps = {
    leftIconTestID: 'SNAP_myzbdNavbarIcon',
    title: 'MyChips',
    leftIconOnPress: goBack,
    leftIconName: ICONS.ARROW_LEFT,
  };

  return (
    <View style={{ flex: 1 }}>
      <NavBarContainer showActivityButton={false} {...navbarProps} />
      <TopPadding />
      <MCOfferwallView adunitId={CONFIG_ENV.MYCHIPS_AD_UNIT} />
    </View>
  );
};
