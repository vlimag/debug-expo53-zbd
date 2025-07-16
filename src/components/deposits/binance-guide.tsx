/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Button } from '../atoms/button';

// Constants
import { colors, typo, spacing } from '../../theme';
import images from '../../theme/images';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { INSTRUCTIONS } from '../../constants/deposits';

// Utils
import { saveToClipboard } from '../../utils/clipboard';

// Redux
import { selectTheme } from '../../selectors/theme';

const MainWrapper = styled.View`
  flex: 1;
  padding: 0 ${spacing.base * 3}px ${spacing.base * 5}px;
`;

const Header = styled.Text`
  font-size: 25px;
  color: ${({ theme }) => theme.colors.defaultText};
  font-family: ${typo.main.whyteSuper};
  letter-spacing: 1px;
  text-transform: uppercase;
  text-align: center;
  margin-top: 20px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.defaultText};
  text-align: center;
  font-size: 14px;
  margin-bottom: 20px;
`;

const InstructionsWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors?.myZbdCardBG};
  width: 100%;
  border-radius: 8px;
  padding: 20px 20px 0px 20px;
`;

const GuideImage = styled(FastImage)`
  width: ${({ $width }) => $width}px;
  height: ${({ $height }) => $height}px;
  margin-top: 20px;
`;

const BulletWrapper = styled.View`
  margin-bottom: 25px;
`;

const NumberedCircle = styled.View`
  background-color: ${colors.offDark2};
  height: 25px;
  width: 25px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
`;

const NumberText = styled.Text`
  color: ${colors.white};
  font-size: 12px;
`;

const Bullet = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
`;

const BulletText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: 14px;
  flex: 1;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const BinanceGuide = ({ invoiceData }: { invoiceData: Record<string, any> }) => {
  const theme = useSelector(selectTheme);
  const [containerWidth, setContainerWidth] = useState(0);

  const onGuideLayout = (event) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  const calculatedHeight = containerWidth ? (50 / 268) * containerWidth : 0;
  return (
    <MainWrapper>
      <Header>BINANCE GUIDE</Header>
      <Description theme={theme}>Follow instructions below to Deposit</Description>
      <InstructionsWrapper $theme={theme}>
        {INSTRUCTIONS.map((point, index) => (
          <BulletWrapper onLayout={(event) => onGuideLayout(event)} key={index}>
            <Bullet>
              <NumberedCircle theme={theme}>
                <NumberText theme={theme}>{index + 1}</NumberText>
              </NumberedCircle>
              <BulletText $theme={theme}>{point.text}</BulletText>
            </Bullet>

            {point.image && (
              <GuideImage
                style={{
                  width: containerWidth,
                  height: calculatedHeight,
                }}
                $width={containerWidth}
                $height={calculatedHeight}
                source={images.binanceScreenshot}
                resizeMode="contain"
              />
            )}
          </BulletWrapper>
        ))}
      </InstructionsWrapper>
      <Button
        iconRight
        isDisabled={!invoiceData?.invoiceRequest}
        wrapperStyles={{
          marginTop: spacing.base * 3,
        }}
        type={PRIMARY_BUTTON}
        label="Copy Invoice"
        onPress={() => saveToClipboard(invoiceData?.invoiceRequest, 'Copied invoice to clipboard')}
      />
    </MainWrapper>
  );
};
