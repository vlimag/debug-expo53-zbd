import { Linking, View, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import styled, { useTheme } from 'styled-components';

// Constants
import { PRIMARY_BUTTON, SIMPLE_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import {
  MW_QR_AUTH_SCANNED,
  QR_CODE_OAUTH_ACCEPT,
  QR_CODE_OAUTH_REJECT,
  QR_CODE_OAUTH_SCANNED,
} from '../constants/qr-auth';
import { USER_PERM, WALLET_PERM, WALLET_SPEND_PERM } from '../constants/oauth2';

// Components
import { BottomActions } from '../components/bottom-actions';
import { Permissions } from '../components/connected-apps/permissions';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { isIphoneX } from '../utils/iphone-x';
import { toastError } from '../utils/toast';
import { spacing } from '../theme';

// Actions
import { qrAuthAction } from '../actions/qrcode-auth';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Types
import { LinkedGameProps } from '../types/account-linking';

const ActionsWrapper = styled(View)`
  bottom: 0;
  width: 100%;
  position: absolute;
  padding: 0 20px ${isIphoneX() ? '35px' : '15px'} 20px;
`;

const ScrollViewWrapper = styled(ScrollView)`
  flex: 1;
  padding: ${spacing.base * 2}px ${spacing.base * 3}px;
  background-color: ${({ theme }) => theme.colors.easterEggBackground};
  padding-top: ${Constants.statusBarHeight + spacing.base * 2}px;
`;

type Props = {
  navigation: Record<string, any>;
  route: {
    params: Partial<{
      oauth2Code: string;
      shouldRedirect: boolean;
      hash: string;
      QRCodeZClient: string;
    }>;
  };
};

export const QROAuth2Screen = ({ route, navigation }: Props) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [hash, setHash] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [QRCodeZClient, setQRCodeZClient] = useState<string>('');
  const [game, setGame] = useState<LinkedGameProps>({});
  const [availableScopes, setAvailableScopes] = useState([]);
  useAndroidBackButton();
  const initialSetup = React.useCallback(async () => {
    const { goBack } = navigation;
    const { params } = route;

    if (!params) {
      setIsLoading(false);
      return;
    }

    const scannedPartnerDetails = await dispatch(
      qrAuthAction({
        hash: params.hash,
        type: params.oauth2Code ? QR_CODE_OAUTH_SCANNED : MW_QR_AUTH_SCANNED,
        QRCodeZClient: params.QRCodeZClient,
        oauth2Code: params.oauth2Code,
      })
    );

    if (scannedPartnerDetails) {
      const scopes = [];
      scannedPartnerDetails.scope?.some((perm) => perm.includes(USER_PERM)) && scopes.push(USER_PERM);
      scannedPartnerDetails.scope?.some((perm) => perm.includes(WALLET_PERM)) && scopes.push(WALLET_PERM);
      scannedPartnerDetails.scope?.some((perm) => perm.includes(WALLET_SPEND_PERM)) && scopes.push(WALLET_SPEND_PERM);
      setAvailableScopes(scopes);
      setIsLoading(false);
      setHash(params.hash);
      setQRCodeZClient(params.QRCodeZClient);
      setGame(scannedPartnerDetails);
    } else {
      setIsLoading(false);
      goBack();
      toastError('We were not able to authenticate at this time. Please try again.');
    }
  }, [navigation]);

  useEffect(() => {
    initialSetup();
  }, [initialSetup]);

  const handleAction: (...args: Array<any>) => any = async (type: string) => {
    const { params: { oauth2Code, shouldRedirect } = {} } = route;
    setIsLoading(true);
    setTimeout(async () => {
      const response = await dispatch(
        qrAuthAction({
          type,
          hash,
          QRCodeZClient,
          shouldRedirect,
          oauth2Code,
          scope: game.scope,
        })
      );

      if (type === QR_CODE_OAUTH_ACCEPT && shouldRedirect && response?.approvalData?.redirectUri) {
        Linking.openURL(
          `${response.approvalData.redirectUri}?state=${response.approvalData.state}&code=${response.approvalData.id}`
        );
        navigation.goBack();
      }
    }, 600);
  };

  return (
    <>
      <ScrollViewWrapper theme={theme}>
        <Permissions theme={theme} game={game} isOauth availableScopes={availableScopes} />
      </ScrollViewWrapper>
      <ActionsWrapper>
        <BottomActions
          isFixed
          hasTwoButtons
          isVertical={false}
          isTransparentBackground
          buttonOneLabel="Connect"
          buttonOneType={PRIMARY_BUTTON}
          buttonOneIcon={ICONS.CHECK}
          buttonTwoIcon={ICONS.CLOSE}
          buttonOneOnPress={() => handleAction(QR_CODE_OAUTH_ACCEPT)}
          buttonOneIsLoading={isLoading}
          buttonTwoType={SIMPLE_BUTTON}
          buttonTwoOnPress={() => handleAction(QR_CODE_OAUTH_REJECT)}
          buttonTwoLabel="Cancel"
          buttonTwoIsLoading={isLoading}
        />
      </ActionsWrapper>
    </>
  );
};
