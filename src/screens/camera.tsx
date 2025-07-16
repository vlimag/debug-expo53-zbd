/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera as CameraComponent, CameraView } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import Constants from 'expo-constants';
import { Share, Platform, ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import * as Animatable from 'react-native-animatable';
import { useSelector } from 'react-redux';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
// Screens
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { CameraNoPermissionScreen } from './camera-no-permission';

// Components
import { QRCode } from '../components/qrcode';
import { Icon } from '../components/icon';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useScreen } from '../hooks/useScreen';
import { goBack as handleGoBack } from '../router/navigation-service';
import { readFromClipboard } from '../utils/clipboard';
import { colors, typo, spacing } from '../theme';
import { parseQRCode } from '../utils/parse-qr';
import { toastError } from '../utils/toast';
import { alert } from '../utils/alert';
import { truncate } from '../utils/string';
import { decodeInvoice } from '../utils/invoices';

// Selectors
import { selectAccount } from '../selectors/account';

// Constants
import { ICONS, REMIX } from '../constants/icons';
import { GAMERTAG_SUFFIX } from '../constants/user';
import { FLASH_MODE_OFF, FLASH_MODE_TORCH } from '../constants/camera';
import {
  BOLT11_TYPE,
  LNURL_PAY_TYPE,
  LNURL_WITHDRAW_TYPE,
  LNURL_LINK_TYPE,
  ZEBEDEE_GAMERTAG_TYPE,
  ZEBEDEE_QR_CODE_AUTH_TYPE,
  ZEBEDEE_QR_CODE_OAUTH2_TYPE,
  ZEBEDEE_VOUCHER_TYPE,
  LN_ADDRESS_TYPE,
} from '../constants/invoices';
import {
  LNURL_PAY_ROUTE,
  USER_DETAILS_ROUTE,
  LNURL_WITHDRAW_ROUTE,
  LNURL_LINK_ROUTE,
  PAYMENT_DETAILS_ROUTE,
  QR_AUTH_ROUTE,
  VOUCHERS_REDEEM_ROUTE,
  QR_OAUTH2_ROUTE,
  CASH_OUT_RADIAL_ROUTE,
} from '../constants/routes';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { CAMERA_SCREEN_WRAPPER } from '../constants/tests';
import images from '../theme/images';

// Assets
import defaultAvatar from '../assets/images/zbd-blue.png';

const isIOS = Platform.OS === PLATFORM_IOS;
const qrCodeSize = 250;

const QRCodeScannerLine = styled(Animatable.View)`
  width: ${qrCodeSize}px;
  height: ${qrCodeSize}px;
  border: 1.5px solid ${colors.offWhite3};
  border-radius: 8px;
  background-color: transparent;
  justify-content: center;
`;

const ScanQRInfo = styled.View`
  width: 134px;
  height: 35px;
  margin-top: 21px;
  border-radius: 2px;
  background-color: rgba(36, 38, 52, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const MyCodePanel = styled(ScreenWrapperContainer)`
  flex-direction: column;
  justify-content: space-between;
  background-color: ${colors.offDark2};
  padding-bottom: 64px;
`;

const TopActionsContainer = styled.View`
  background-color: rgba(36, 38, 52, ${({ $isScanPanel }) => ($isScanPanel ? 0.5 : 0)});
  border-radius: 2px;
  z-index: 10;
  padding: ${isIOS ? Constants.statusBarHeight + spacing.base * 2 : 20}px 15px 20px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;

const TopActionsButton = styled.Pressable`
  height: 40px;
  width: 40px;
  background-color: ${({ $isScanPanel }) => ($isScanPanel ? '#242634' : 'transparent')};
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: ${({ $isScanPanel, $isScanButton }) => ($isScanPanel || !$isScanButton ? 1 : 0)};
`;

const SwitchButtonContainer = styled.View`
  width: 227px;
  height: 40px;
  background-color: #242634;
  border-radius: 19px;
  display: flex;
  flex-direction: row;
`;

const SwitchButton = styled.TouchableOpacity`
  width: 50%;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 19px;
  ${({ $selected }) => ($selected ? `background-color: ${colors.magicBlue}` : '')}
`;

const SwitchButtonText = styled.Text`
  color: ${colors.offWhite3};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
`;

const BottomActionsContainer = styled(Animatable.View)`
  height: 138px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
`;

const BottomActions = styled.View`
  background-color: rgba(36, 38, 52, 0.5);
  border-radius: 2px;
  padding: 24px 22px 34px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;

const BottomAction = styled.TouchableOpacity`
  width: 155px;
  height: 48px;
  border: 1px solid ${colors.offWhite3};
  border-radius: 4px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: row;
`;

const BottomActionText = styled.Text`
  color: ${colors.offWhite3};
  font-size: 16px;
  margin-left: 10px;
  font-family: ${typo.main.whyteBold};
`;

const QRCodeContainer = styled(Animatable.View)`
  display: flex;
  flex-direction: column;
  z-index: 10;
  align-items: center;
`;

const QRCodeContent = styled.View`
  padding: 4px;
  background-color: white;
  border-radius: 6px;
`;

const ShareButton = styled.TouchableOpacity`
  width: 134px;
  height: 35px;
  margin-top: 21px;
  border: 1px solid ${colors.offWhite3};
  border-radius: 2px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ButtonText = styled.Text`
  color: ${colors.offWhite3};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
`;

const UserInfoContainer = styled(Animatable.View)`
  display: flex;
  justify-content: center;
  flex-direction: row;
`;

const UserAvatar = styled.Image`
  width: 74px;
  height: 74px;
  border-radius: 37px;
`;

const UserInformation = styled.View`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-left: 20px;
  height: 74px;
`;

const ScanToPayText = styled.Text`
  font-size: 14px;
  color: ${colors.darkGray3};
`;

const UsernameText = styled.Text`
  color: ${colors.offWhite3};
  font-size: ${({ $isLong }) => ($isLong ? 16 : 22)}px;
  font-family: ${typo.main.whyteBold};
`;

const GamertagView = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const GamertagText = styled.Text`
  color: ${colors.offWhite3};
  font-size: ${({ $isLong }) => ($isLong ? 12 : 14)}px;
  margin-left: 6px;
`;

const Overlay = styled.View<{ $screenWidth: number; $screenHeight: number }>`
  top: 0;
  left: 0;
  z-index: 0;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  background-color: ${colors.black};
  height: ${({ $screenHeight }) => $screenHeight}px;
`;

const OutterWrapper = styled.View`
  flex: 1;
  background-color: ${colors.black};
`;

const ScanWrapper = styled(Animated.View)<{ $screenWidth: number }>`
  flex: 1;
  width: ${({ $screenWidth }) => $screenWidth}px;
`;

type Props = {
  account: Record<string, any>;
  route: Record<string, any>;
  navigation: Record<string, any>;
};

export const Camera = ({ navigation, route }: Props) => {
  const { screenWidth, screenHeight } = useScreen();
  const screenRatio = screenHeight / screenWidth;
  const camera = useRef(null);
  const isFocused = useIsFocused();
  const account = useSelector(selectAccount);
  const [, setImagePadding] = useState<number>(0);
  const [showCamera, setShowCamera] = useState<boolean>(true);
  const [isScanPanel, setIsScanPanel] = useState<boolean>(true);
  const [canCameraScanQR, setCanCameraScanQR] = useState<boolean>(false);
  const [flashMode, setFlashMode] = useState<string>(FLASH_MODE_OFF);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean>(true);
  const [processingScannedInfo, setProcessingScannedInfo] = useState<boolean>(false);
  useAndroidBackButton();

  useEffect(() => {
    getPermissionsAsync();
    const { params } = route;
    params?.myQrCode && handleSwitchPanel(false);
    return () => {
      camera.current?.pausePreview?.();
    };
  }, []);

  const handleSwitchPanel = (value: boolean) => {
    setIsScanPanel(value);
  };

  // the camera must be loaded in order to access the supported ratios
  const setCameraReady = async () => await prepareRatio();

  const getPermissionsAsync = async () => {
    const GRANTED = 'granted';
    const { status: currStatus } = (await CameraComponent.getCameraPermissionsAsync?.()) || {};
    if (currStatus === GRANTED) setIsScanPanel(true);

    if (currStatus !== GRANTED) {
      const { status } = (await CameraComponent.requestCameraPermissionsAsync?.()) || {};

      if (status === GRANTED) {
        setHasCameraPermission(true);
        setIsScanPanel(true);
      }
    }
  };

  const handleBarCodeScanned = async ({ data }: Record<string, any>) => {
    const { navigate } = navigation;
    if (processingScannedInfo) return;
    setProcessingScannedInfo(true);

    const errCallback = () => setProcessingScannedInfo(false);

    const parsedQRCode = await parseQRCode(data, errCallback);

    if (parsedQRCode) {
      setProcessingScannedInfo(false);

      switch (parsedQRCode.type) {
        case BOLT11_TYPE: {
          const invoiceDetails = decodeInvoice(parsedQRCode.data?.invoice);

          if (!invoiceDetails?.amount || invoiceDetails?.amount === 'null') {
            navigate(CASH_OUT_RADIAL_ROUTE, {
              partner: {
                logo: images.payIcon,
              },
              invoice: parsedQRCode.data?.invoice,
            });
            break;
          }

          navigate(PAYMENT_DETAILS_ROUTE, { ...parsedQRCode });
          break;
        }

        case LNURL_WITHDRAW_TYPE:
          navigate(LNURL_WITHDRAW_ROUTE, { ...parsedQRCode });
          break;

        case LN_ADDRESS_TYPE: {
          navigate(CASH_OUT_RADIAL_ROUTE, {
            partner: {
              lnAddress: parsedQRCode.data.lnAddress,
              isCustom: true,
            },
          });
          break;
        }

        case LNURL_LINK_TYPE:
          navigate(LNURL_LINK_ROUTE, { ...parsedQRCode });
          break;

        case LNURL_PAY_TYPE:
          navigate(LNURL_PAY_ROUTE, { ...parsedQRCode });
          break;

        case ZEBEDEE_GAMERTAG_TYPE:
          navigate(USER_DETAILS_ROUTE, { ...parsedQRCode });
          break;

        case ZEBEDEE_QR_CODE_AUTH_TYPE:
          navigate(QR_AUTH_ROUTE, { ...parsedQRCode.data });
          break;

        case ZEBEDEE_QR_CODE_OAUTH2_TYPE:
          navigate(QR_OAUTH2_ROUTE, { ...parsedQRCode.data });
          break;

        case ZEBEDEE_VOUCHER_TYPE:
          navigate(VOUCHERS_REDEEM_ROUTE, { ...parsedQRCode });
          break;

        default:
          break;
      }
    }
  };

  const handleToggleFlash = () => {
    return setFlashMode(flashMode === FLASH_MODE_OFF ? FLASH_MODE_TORCH : FLASH_MODE_OFF);
  };

  const handleImageSelection = async () => {
    try {
      if (isPickingImage) return;
      setIsPickingImage(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled) {
        await CameraComponent.scanFromURLAsync(result.assets?.[0]?.uri)
          .then((res) => {
            handleBarCodeScanned({
              data: res?.[0]?.data,
            });
          })
          .catch((err) => {
            alert({
              title: 'Could not find QR',
              description: "The image you've selected does not contain a QR image. Please try again!",
            });
            console.log(err);
          });
      }
    } catch (err) {
      toastError('Could not open gallery to choose image.');
    } finally {
      setIsPickingImage(false);
    }
  };

  const handlePickImage = async () => {
    if (Platform.OS === PLATFORM_IOS) {
      const { status } = (await ImagePicker.getMediaLibraryPermissionsAsync?.()) || {};

      console.log('STATUS === ', status);

      if (status !== 'granted') {
        const { status } = (await ImagePicker.requestMediaLibraryPermissionsAsync?.()) || {};
        if (status !== 'granted')
          alert({
            title: 'Error',
            description: 'We need camera roll permissions in order to import images!',
          });
        else await handleImageSelection();
      } else {
        await handleImageSelection();
      }
    } else {
      await handleImageSelection();
    }
  };

  const handlePasteInvoice = async () => {
    const clipboard = await readFromClipboard();
    handleBarCodeScanned({
      data: clipboard,
    });
  };

  const handleShareQRCode = async () => {
    const {
      data: { username, publicStaticCharge },
    } = account;
    const message = `https://zbd.gg/${username} \n\nThis is my personal QR code. It allows anyone to send me Bitcoin and messages directly to my ZBD.

${publicStaticCharge}`;

    try {
      const result = await Share.share({
        message,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      toastError('Sharing did not work. Please try again.');
    }
  };

  const prepareRatio = async () => {
    try {
      let desiredRatio = '4:3';

      // This issue only affects Android
      if (Platform.OS === PLATFORM_ANDROID && camera) {
        const ratios = await camera.current.getSupportedRatiosAsync();
        // Calculate the width/height of each of the supported camera ratios
        // These width/height are measured in landscape mode
        // find the ratio that is closest to the screen ratio without going over
        const distances = {};
        const realRatios = {};
        let minDistance = null;

        // eslint-disable-next-line no-restricted-syntax
        for (const ratioAux of ratios) {
          const parts = ratioAux.split(':');
          const realRatio = parseInt(parts[0], 10) / parseInt(parts[1], 10);
          realRatios[ratioAux] = realRatio;
          // ratioAux can't be taller than screen, so we don't want an abs()
          const distance = screenRatio - realRatio;
          distances[ratioAux] = realRatio;

          if (minDistance === null) {
            minDistance = ratioAux;
          } else if (distance >= 0 && distance < distances[minDistance]) {
            minDistance = ratioAux;
          }
        }

        // set the best match
        desiredRatio = minDistance || '4:3';
        //  calculate the difference between the camera width and the screen height
        const remainder = Math.floor((screenHeight - realRatios[desiredRatio] * screenWidth) / 2);
        // set the preview padding and preview ratio
        setImagePadding(remainder);
        setTimeout(() => setCanCameraScanQR(true), 500);
      }
    } catch (err) {
      setTimeout(() => setCanCameraScanQR(true), 500);
    }
  };

  const renderTopActions = () => (
    <TopActionsContainer $isScanPanel={isScanPanel}>
      <TopActionsButton onPress={handleToggleFlash} $isScanPanel={isScanPanel} $isScanButton={true}>
        <Icon name={flashIcon} type={REMIX} color={colors.white} size={26} />
      </TopActionsButton>
      <SwitchButtonContainer>
        <SwitchButton onPress={() => handleSwitchPanel(true)} $selected={isScanPanel}>
          <SwitchButtonText>Scan</SwitchButtonText>
        </SwitchButton>
        <SwitchButton
          onPress={() => {
            setShowCamera(false);
            handleSwitchPanel(false);
          }}
          $selected={!isScanPanel}
        >
          <SwitchButtonText>My Code</SwitchButtonText>
        </SwitchButton>
      </SwitchButtonContainer>
      <TopActionsButton onPress={handleGoBack} $isScanPanel={isScanPanel} $isScanButton={false}>
        <Icon name={ICONS.CLOSE} color={colors.white} size={26} />
      </TopActionsButton>
    </TopActionsContainer>
  );

  const IndicatorsMemo = useCallback(
    () => (
      <>
        {(!canCameraScanQR || processingScannedInfo) && !isIOS && (
          <ActivityIndicator key="idc1" color={colors.magicBlue} size={25} />
        )}
      </>
    ),
    [canCameraScanQR, processingScannedInfo]
  );

  const renderScanPanel = () =>
    isFocused || isIOS ? (
      <ScanWrapper $screenWidth={screenWidth} entering={FadeIn} exiting={FadeOut}>
        <CameraView
          ref={camera}
          onCameraReady={() => {
            setTimeout(() => setShowCamera(true), 100);
            setCameraReady();
          }}
          ratio={'16:9'}
          onBarcodeScanned={
            (canCameraScanQR && showCamera && !processingScannedInfo) || isIOS ? handleBarCodeScanned : null
          }
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          {!showCamera && Platform.OS === PLATFORM_IOS && (
            <Overlay $screenWidth={screenWidth} $screenHeight={screenHeight} />
          )}
          {renderTopActions()}
          <QRCodeContainer animation="fadeIn" easing="ease-in">
            <QRCodeScannerLine>
              <IndicatorsMemo />
            </QRCodeScannerLine>
            <ScanQRInfo>
              <ButtonText>Scan a QR code</ButtonText>
            </ScanQRInfo>
          </QRCodeContainer>
          <BottomActionsContainer animation="fadeIn" easing="ease-in">
            <BottomActions>
              <BottomAction onPress={handlePickImage}>
                <Icon name={ICONS.IMAGE} color={colors.offWhite3} size={21} />
                <BottomActionText>Import</BottomActionText>
              </BottomAction>
              <BottomAction onPress={handlePasteInvoice}>
                <Icon name={ICONS.CLIPBOARD} color={colors.offWhite3} size={21} />
                <BottomActionText>Paste</BottomActionText>
              </BottomAction>
            </BottomActions>
          </BottomActionsContainer>
        </CameraView>
      </ScanWrapper>
    ) : null;

  const renderMyCodePanel = () => {
    const {
      data: { username, image, publicStaticCharge },
    } = account;
    const qrCode = publicStaticCharge;
    const truncatedUsername = truncate(username, 25);
    const gamerTag = `${truncatedUsername}${GAMERTAG_SUFFIX}`;
    const isLong = username.length > 14;
    return (
      <MyCodePanel>
        {renderTopActions()}
        <QRCodeContainer animation="fadeIn" easing="ease-in">
          <QRCodeContent>
            <QRCode size={228} logoSize={85} value={qrCode} />
          </QRCodeContent>
          <ShareButton onPress={handleShareQRCode}>
            <ButtonText>Share QR code</ButtonText>
          </ShareButton>
        </QRCodeContainer>
        <UserInfoContainer animation="fadeIn" easing="ease-in">
          {
            <UserAvatar
              source={
                image
                  ? {
                      uri: image,
                    }
                  : defaultAvatar
              }
            ></UserAvatar>
          }
          <UserInformation>
            <ScanToPayText>Scan to pay</ScanToPayText>
            <UsernameText $isLong={isLong}>{truncatedUsername}</UsernameText>
            <GamertagView $isLong={isLong}>
              <Icon name={ICONS.FLASH} type={REMIX} color={colors.yellow2} size={isLong ? 15 : 18}></Icon>
              <GamertagText>{gamerTag}</GamertagText>
            </GamertagView>
          </UserInformation>
        </UserInfoContainer>
      </MyCodePanel>
    );
  };

  if (hasCameraPermission === false) return <CameraNoPermissionScreen />;
  const flashIcon = flashMode === FLASH_MODE_OFF ? ICONS.FLASH : ICONS.FLASH_OFF;
  return (
    <OutterWrapper testID={CAMERA_SCREEN_WRAPPER}>
      {isScanPanel ? renderScanPanel() : renderMyCodePanel()}
    </OutterWrapper>
  );
};
