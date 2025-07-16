import React, { memo } from 'react';
import styled, { useTheme } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { DARK_THEME } from '../../constants/themes';

// Assets
import lightning from '../../assets/images/lightning.png';
import lightningStroke from '../../assets/images/lightning-stroke.png';

const LNAddrContainer = styled(AnimatedTouchable)`
  height: 34px;
  width: 100%;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.darkerCard};
  border-radius: 57px;
  gap: 4px;
`;

const LNAddrText = styled(PrimaryLabel)`
  max-width: 80%;
`;

export const LnAddrComp = memo(
  ({ lnAddr, handleAddressClicked }: { lnAddr: string; handleAddressClicked: () => void }) => {
    const theme = useTheme();
    return (
      <LNAddrContainer onPress={handleAddressClicked}>
        <FastImage
          style={{
            width: 13,
            height: 17,
          }}
          source={theme.type === DARK_THEME ? lightning : lightningStroke}
        />
        <LNAddrText numberOfLines={1}>{lnAddr}</LNAddrText>
      </LNAddrContainer>
    );
  },
  (prevProps, nextProps) => prevProps.lnAddr === nextProps.lnAddr
);
