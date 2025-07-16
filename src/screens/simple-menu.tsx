import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { ScrollView } from 'react-native';
import { useTheme } from 'styled-components/native';

// Components
import { TopPadding } from '../components/atoms/top-padding';
import { ListItem } from '../components/list-item';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack, navigate } from '../router/navigation-service';
import { selectAccount } from '../selectors/account';
import { toastError } from '../utils/toast';

// Constants
import { ICONS } from '../constants/icons';
import { verifyEmailForFeature } from '../constants/messages';
import { SIMPLE_MENU_SCREEN_WRAPPER_ID } from '../constants/tests';
import { SIMPLE_MENU } from '../constants/routes';

type Props = {
  route: Record<string, any>;
  clickSettingsMenuItem: (...args: Array<any>) => any;
};

export const SimpleMenuScreen = ({ route, clickSettingsMenuItem }: Props) => {
  const {
    data: { isEmailVerified },
  } = useSelector(selectAccount);
  const theme = useTheme();
  const [params, setParams] = useState(route.params);
  const prevParamsRef = useRef(null);

  useEffect(() => {
    setParams(route.params);
  }, [route.params]);

  const handleReturn = () => {
    if (prevParamsRef.current) {
      setParams(prevParamsRef.current);
      prevParamsRef.current = null;
      return;
    }
    goBack();
  };

  useAndroidBackButton(handleReturn);

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer
      leftIconOnPress={handleReturn}
      title={params?.title || 'Menu'}
      leftIconName={ICONS.ARROW_LEFT}
      leftIconColor={theme.colors.textPrimary}
    />
  );

  const handleClickMenuItem = (item) => {
    clickSettingsMenuItem?.(item);
    if (item.emailVerificationRequired && !isEmailVerified) return toastError(verifyEmailForFeature);
    item.onPress
      ? item.onPress()
      : navigate(item.route, {
          screen: item.screen ? item.screen : undefined,
          ...item.routeParams,
        });

    if (item.route === SIMPLE_MENU) prevParamsRef.current = params;
  };

  return (
    <ScreenWrapperContainer testID={SIMPLE_MENU_SCREEN_WRAPPER_ID}>
      {renderNavBar()}
      <TopPadding />
      <ScrollView>
        {params?.items?.map((item, index) => (
          <ListItem
            bold
            key={item.label}
            isLastItem={index === params.items.length - 1}
            onPress={() => {
              item.onPress && item.onPress();
              handleClickMenuItem(item);
            }}
            imageIcon={item.imageIcon}
            {...item}
          />
        ))}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
