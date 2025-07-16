import { ScrollView, View } from 'react-native';
import React, { useState, useEffect } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Constants
import { MAGIC_GREEN_BUTTON, SECONDARY_TRANSPARENT_BUTTON } from '../constants/buttons';
import { TRANSACTION_SOURCE_APPS } from '../constants/transactions';
import { RESIZE_CONTAIN } from '../constants/image';
import {
  MW_QR_AUTH_SCANNED,
  MW_QR_AUTH_ACCEPT,
  MW_QR_AUTH_REJECT,
  QR_CODE_OAUTH_ACCEPT,
  QR_CODE_OAUTH_REJECT,
  QR_CODE_OAUTH_SCANNED,
} from '../constants/qr-auth';
import { typo } from '../theme';

// Selectors
import { selectAccount } from '../selectors/account';

// Components
import { BottomActions } from '../components/bottom-actions';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';

// Utils
import { isIphoneX } from '../utils/iphone-x';
import { toastInfo } from '../utils/toast';
import { goBack } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Actions
import { qrAuthAction } from '../actions/qrcode-auth';

// Assets
import zbdonline from '../assets/images/companion/zbdonline.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const COMPANION_IMAGE_TITLE_MAP = {
  [TRANSACTION_SOURCE_APPS.TWITCH]: { title: 'Twitch' },
  [TRANSACTION_SOURCE_APPS.DISCORD]: { title: 'Discord' },
  [TRANSACTION_SOURCE_APPS.TELEGRAM]: { title: 'Telegram' },
  [TRANSACTION_SOURCE_APPS.BROWSER_EXTENSION]: { title: 'Z Browser Extension' },
  [TRANSACTION_SOURCE_APPS.STREAMER]: { title: 'ZBD Streamer' },
};

const ScrollWrapper = styled(ScrollView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background2};
`;

const BodyWrapper = styled(View)`
  flex: 1;
  align-items: center;
  justify-content: flex-start;
  padding-top: 75px;
`;

const Title = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.feedbackText};
  font-size: 32px;
  max-width: 85%;
  text-align: center;
  line-height: 42px;
`;

const ImageWrapper = styled.View`
  width: 230px;
  height: 220px;
  align-items: center;
`;

const ConnectImage = styled.Image`
  width: 204px;
  height: 203px;
`;

const WelcomeText = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.neutralText};
  max-width: 280px;
  line-height: 24px;
  padding-bottom: 5px;
  text-align: center;
  font-size: ${typo.size.medium}px;
`;

const DescriptionNote = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.neutralText};
  max-width: 280px;
  padding-top: 10px;
  line-height: 24px;
  text-align: center;
  font-size: ${typo.size.medium}px;
`;

const ButtonsWrapper = styled(View)`
  bottom: 0;
  width: 100%;
  position: absolute;
  padding-bottom: ${isIphoneX() ? 35 : 15}px;
`;

type Props = {
  route: Record<string, any>;
};

export const QRAuthScreen = ({ route }: Props) => {
  useAndroidBackButton();
  const account = useSelector(selectAccount);
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hash, setHash] = useState<string>('');
  const [QRCodeZClient, setQRCodeZClient] = useState<string>('');

  useEffect(() => {
    const init = async () => {
      const scannedCompanionAppDetails = await dispatch(
        qrAuthAction({
          hash: route.params.hash,
          type: route.params.oauth2Code ? QR_CODE_OAUTH_SCANNED : MW_QR_AUTH_SCANNED,
          QRCodeZClient: route.params.QRCodeZClient,
          oauth2Code: route.params.oauth2Code,
        })
      );

      if (scannedCompanionAppDetails) {
        const { QRCodeZClient } = scannedCompanionAppDetails;
        setIsLoading(false);
        setHash(route.params.hash);
        setQRCodeZClient(route.params.QRCodeZClient || QRCodeZClient);
      } else {
        goBack();
        toastInfo('This companion app is not enabled for your ZBD account.');
      }
    };

    init();
  }, [qrAuthAction, route.params]);

  const handleAction = async (type) => {
    setIsLoading(true);
    await dispatch(
      qrAuthAction({
        type,
        hash,
        QRCodeZClient,
        isBotBtn: route.params.isBotBtn,
        oauth2Code: route.params.oauth2Code,
      })
    );
  };

  const title = COMPANION_IMAGE_TITLE_MAP[QRCodeZClient]
    ? `Trying to connect to ${COMPANION_IMAGE_TITLE_MAP[QRCodeZClient].title}?`
    : 'Loading connection details for app...';

  return (
    <>
      <ScrollWrapper contentContainerStyle={{ flex: 1 }}>
        <BodyWrapper>
          <ImageWrapper>
            <ConnectImage source={zbdonline} resizeMode={RESIZE_CONTAIN} />
          </ImageWrapper>
          <WelcomeText>Hey {account.data.username},</WelcomeText>
          <Title>{title}</Title>
          <DescriptionNote>Use your Bitcoin anywhere online by connecting the ZBD App</DescriptionNote>
        </BodyWrapper>
      </ScrollWrapper>
      <ButtonsWrapper>
        <BottomActions
          isFixed
          hasTwoButtons
          isVertical
          isTransparentBackground
          buttonTwoType={MAGIC_GREEN_BUTTON}
          buttonTwoOnPress={() => handleAction(route.params.oauth2Code ? QR_CODE_OAUTH_ACCEPT : MW_QR_AUTH_ACCEPT)}
          buttonTwoLabel="Connect"
          buttonTwoIsLoading={isLoading}
          buttonOneType={SECONDARY_TRANSPARENT_BUTTON}
          buttonOneOnPress={() => handleAction(route.params.oauth2Code ? QR_CODE_OAUTH_REJECT : MW_QR_AUTH_REJECT)}
          buttonOneLabel="Cancel"
          buttonOneIsLoading={isLoading}
        />
      </ButtonsWrapper>
    </>
  );
};
