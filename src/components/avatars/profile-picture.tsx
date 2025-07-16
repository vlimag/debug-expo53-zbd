import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { ImageStyle } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import base64 from 'base64-js';
import BigNumber from 'bignumber.js';
import filesize from 'filesize';

// Assets
import zbdAnimation from '../../assets/animations/lottie/ZBDLoader.json';

// Actions
import { uploadImage } from '../../actions/s3-upload';

// Constants
import { colors, typo } from '../../theme';
import { RESIZE_CONTAIN } from '../../constants/image';
import { MAX_IMG_FILE_SIZE_MB } from '../../constants/uploads';

// Selectors
import { selectAccountUsername, selectProfileImgSrc } from '../../selectors/account';

// Utils
import { toastError } from '../../utils/toast';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const AvatarOutterWrapper = styled.TouchableOpacity`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 200px;
  opacity: ${({ $translucent }) => ($translucent ? 0.5 : 1)};
  background-color: ${colors.offBlack7};
`;

const StyledLottie = styled(LottieView)`
  z-index: 300;
  height: 40px;
`;

const ProfileImage = styled(FastImage)`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  margin-top: ${({ $topPadding }) => ($topPadding ? 10 : 0)}px;
  margin-bottom: ${({ $marginBottom }) => $marginBottom || 0}px;
  justify-content: flex-end;
`;

const StyledLinearGradient = styled(LinearGradient)`
  height: 100%;
  width: 100%;
  position: absolute;
  top: 0;
  border-radius: 200px;
`;

const Placeholder = styled.TouchableOpacity`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 200px;
  align-items: center;
  display: flex;
  justify-content: center;
`;

const FirstLetter = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: ${({ $size }) => ($size > 40 ? 24 : 16)}px;
  color: white;
  z-index: 999;
  text-transform: uppercase;
  top: 1px;
`;

const IndicatorWrapper = styled(Animated.View)`
  position: absolute;
  width: 100%;
  height: 100px;
  justify-content: center;
  align-items: center;
  top: -40px;
`;

const InnerIndicatorWrapper = styled.View`
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  justify-content: ${({ $center }) => ($center ? 'center' : 'flex-end')};
  align-items: center;
  z-index: ${({ $zIndex }) => $zIndex || 1};
`;

type Props = {
  imgStyle?: Record<string, any>;
  containerStyle?: Record<string, any>;
  placeholderStyle?: Record<string, any>;
  translucent?: Boolean;
  key?: string;
  size?: number;
  disabled?: Boolean;
  srcOveride?: string;
};

const ProfileImageComp = memo(
  ({
    key,
    imgStyle,
    size,
    setLoading,
    srcOveride,
    imgSrc,
  }: {
    key: string;
    imgStyle: ImageStyle;
    size: number;
    setLoading: (loading: boolean) => void;
    srcOveride: string;
    imgSrc: { uri: any };
  }) => {
    const handleLoadStart = useCallback(() => setLoading(true), [setLoading]);
    const handleLoadEnd = useCallback(() => setLoading(false), [setLoading]);
    const handleLoadError = useCallback(() => setLoading(false), [setLoading]);

    const source = useMemo(() => {
      return { uri: srcOveride ? srcOveride : imgSrc.uri };
    }, [srcOveride, imgSrc.uri]);

    return (
      <ProfileImage
        key={key}
        style={imgStyle}
        $size={size}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onLoadError={handleLoadError}
        resizeMode={RESIZE_CONTAIN}
        source={source}
      />
    );
  },
  (prevProps, nextProps) => prevProps.srcOveride === nextProps.srcOveride && prevProps.imgSrc === nextProps.imgSrc
);

export const ProfilePic = memo(
  ({
    key,
    translucent = false,
    size = 56,
    imgStyle,
    containerStyle,
    placeholderStyle,
    disabled = false,
    srcOveride,
  }: Props) => {
    const [loading, setLoading] = useState(true);
    const username = useSelector(selectAccountUsername);
    const imgSrc = useSelector(selectProfileImgSrc);
    const dispatch = useAppDispatch();

    const handleSave = useCallback(async (image: ImagePicker.ImagePickerResult) => {
      const { assets } = image;
      if (!assets?.length) return;
      const uriSplit = assets[0].uri.split('/');
      const name = uriSplit[uriSplit.length - 1] || 'profile.jpg';
      const imgFileBytes = base64.byteLength(assets[0].base64);
      const { value: imgFileMegaBytes } = filesize(imgFileBytes, {
        exponent: 2,
        // MB
        output: 'object',
      });

      // Only upload images smaller than 5MB
      if (new BigNumber(imgFileMegaBytes).isGreaterThan(MAX_IMG_FILE_SIZE_MB)) {
        toastError(`File size exceeded limit of ${MAX_IMG_FILE_SIZE_MB}MB`);
        return;
      }

      dispatch(
        uploadImage({
          uri: assets[0].uri,
          name,
          type: 'image/*',
        })
      );
    }, []);

    const handleEditCustomImg = useCallback(async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
        aspect: [4, 4],
        allowsEditing: true,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        base64: true,
      });
      if (!result.canceled) handleSave(result);
    }, [handleSave]);

    useEffect(() => {
      if (!imgSrc && !srcOveride) {
        setLoading(true);
        return;
      }

      setLoading(false);
    }, [imgSrc, srcOveride]);

    if (!imgSrc && !srcOveride)
      return (
        <Placeholder disabled={disabled} onPress={handleEditCustomImg} style={placeholderStyle} $size={size}>
          <StyledLinearGradient colors={[colors.magicBlue, colors.blue]} />
          <FirstLetter $size={size}>{username?.charAt(0)}</FirstLetter>
        </Placeholder>
      );

    return (
      <AvatarOutterWrapper
        onPress={handleEditCustomImg}
        $translucent={translucent}
        style={containerStyle}
        $size={size}
        disabled={disabled}
      >
        <ProfileImageComp
          key={key}
          imgStyle={imgStyle}
          size={size}
          setLoading={setLoading}
          srcOveride={srcOveride}
          imgSrc={imgSrc}
        />
        {loading && (
          <IndicatorWrapper pointerEvents="none" entering={FadeIn} exiting={FadeOut}>
            <InnerIndicatorWrapper $zIndex={300}>
              <StyledLottie source={zbdAnimation} autoPlay loop />
            </InnerIndicatorWrapper>
          </IndicatorWrapper>
        )}
      </AvatarOutterWrapper>
    );
  }
);
