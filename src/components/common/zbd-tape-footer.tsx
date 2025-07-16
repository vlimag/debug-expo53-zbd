import React, { useState, useEffect } from 'react';
import { Image } from 'react-native';
import styled from 'styled-components/native';

// Utils and Services
import { navigate } from '../../router/navigation-service';

// Constants
import { EARN_ROUTE } from '../../constants/routes';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useScreen } from '../../hooks/useScreen';

// Components
import { RESIZE_CONTAIN } from '../../constants/image';

// Assets
import bottomFooter from '../../assets/images/brand-tape.png';

const FooterImage = styled.Image<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth}px;
  margin-top: -50px;
  z-index: -1;
`;

const ExtendedFooter = styled.View`
  width: 100%;
  height: 400px;
  margin-bottom: -400px;
`;

export const ZBDTapeFooter = () => {
  const { screenWidth } = useScreen();
  const [imageHeight, setImageHeight] = useState(0);
  useAndroidBackButton(() => navigate(EARN_ROUTE));

  useEffect(() => {
    const getImageDimensions = () => {
      const source = Image.resolveAssetSource(bottomFooter);
      const { width: imageWidth, height: imageHeight } = source || {};
      const calculatedHeight = (screenWidth * imageHeight) / imageWidth;
      setImageHeight(calculatedHeight);
    };

    getImageDimensions();
  }, []);
  return (
    <>
      <FooterImage
        $screenWidth={screenWidth}
        resizeMode={RESIZE_CONTAIN}
        style={{
          height: imageHeight,
        }}
        source={bottomFooter}
      />
      <ExtendedFooter />
    </>
  );
};
