/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { BackHandler } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { BottomActions } from '../components/bottom-actions';
import { Icon } from '../components/icon';
// Router
import { goBack, navigate } from '../router/navigation-service';

// Selectors
import { selectTheme } from '../selectors/theme';

// Constants
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { WEB_VIEW_ROUTE } from '../constants/routes';
import { UNLEASH_MAINTENANCE_MODE } from '../constants/unleash';
import { spacing, typo } from '../theme';

// Utils
import { vibrate } from '../utils/vibrate';
import { toastInfo } from '../utils/toast';
import { refreshAppData } from '../utils/refresh-app-data';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

// Services
import { isToggleEnabled } from '../services/unleash';

// Actions
import { fetchWallet } from '../actions/fetch-wallet';

// Store
import { store } from '../store';

const InnerWrapper = styled.View`
  flex: 1;
  padding-bottom: 50px;
  align-items: center;
  justify-content: center;
`;

const Title = styled.Text`
  font-family: ${typo.main.whyteSuper};
  text-transform: uppercase;
  font-size: ${typo.size.large}px;
  color: ${({ theme }) => theme.colors.listItemText};
  text-align: center;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.listItemDescription};
  padding: 20px 40px;
  text-align: center;
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteRegular};
`;

const HeaderImage = styled(FastImage)<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth - 32}px;
`;

const BottomWrapper = styled.TouchableOpacity`
  flex-direction: row;
  padding: 0 ${spacing.base * 3}px 20px;
  width: 100%;
  justify-content: center;
`;

const BottomLabel = styled.Text`
  text-decoration: underline;
  color: ${({ theme }) => theme.colors.listItemText};
  text-decoration-color: ${({ theme }) => theme.colors.neutralText};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.middle}px;
  margin-right: ${spacing.base}px;
`;

type Props = {
  route: Record<string, any>;
};

export const ForbiddenAccessScreen = ({ route }: Props) => {
  const { screenWidth } = useScreen();
  const theme = useSelector(selectTheme);
  const [calcImageHeight, setCalcImageHeight] = useState(0);
  const dispatch = useAppDispatch();
  const { params } = route;
  const { data } = params;

  useEffect(() => {
    // Vibrate the device for attention
    vibrate(200);
    setTimeout(() => {
      vibrate(200);
    }, 100);
    const backAction = () => true;
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, []);

  const handleTryAgain = async () => {
    const isStillEnabled = await isToggleEnabled(UNLEASH_MAINTENANCE_MODE);
    isStillEnabled && toastInfo('App is still down for routine maintenance.\nPlease try again later.');

    if (!isStillEnabled) {
      await dispatch(fetchWallet() as any);
      refreshAppData(store);
      goBack();
    }
  };

  return (
    <ScreenWrapperContainer>
      <InnerWrapper>
        <HeaderImage
          $screenWidth={screenWidth}
          style={{
            height: calcImageHeight,
          }}
          source={require('../assets/images/flash-screens/header.png')}
          resizeMode={FastImage.resizeMode.contain}
          onLoad={(evt) =>
            setCalcImageHeight(
              (evt.nativeEvent.height / evt.nativeEvent.width) * (screenWidth - 32) // By this, you keep the image ratio
            )
          }
        />
        <Title>{data?.title || 'Region / Country\nNot Avaialble'}</Title>
        <Description>
          {data?.desc ||
            'We are always working to bring our services to more places around the world, so please be patient!'}
        </Description>
        <BottomActions
          isFixed
          hasTwoButtons={false}
          isVertical={false}
          buttonOneLabel="Try Again!"
          buttonOneType={PRIMARY_BUTTON}
          buttonOneOnPress={handleTryAgain}
        />
      </InnerWrapper>
      {data?.bottom && (
        <BottomWrapper
          onPress={() =>
            navigate(WEB_VIEW_ROUTE, {
              uri: data.bottom.uri,
            })
          }
        >
          <BottomLabel>{data.bottom.desc}</BottomLabel>
          <Icon name={ICONS.EXTERNAL_LINK} color={theme.colors.textPrimary} size={18} />
        </BottomWrapper>
      )}
    </ScreenWrapperContainer>
  );
};
