/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled from 'styled-components/native';

// Components
import { colors, typo, spacing } from '../../theme';

const TopActionsContainer = styled.View`
  z-index: 10;
  display: flex;
  border-radius: 2px;
  flex-direction: row;
  justify-content: center;
  padding: ${spacing.base * 3}px;
`;

const SwitchButtonContainer = styled.View`
  height: 40px;
  background-color: ${({ theme }) => theme.colors.background5};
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
  color: ${({ theme, $selected }) => ($selected ? colors.offWhite3 : theme.colors.textPrimary)};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
`;

type Props = {
  leftButtonText?: string;
  rightButtonText?: string;
  setIsPrimaryPanel: (...args: Array<any>) => any;
  isPrimaryPanel: boolean;
};

export const DepositSwitch = ({
  leftButtonText = 'Guide',
  rightButtonText = 'View QR Code',
  setIsPrimaryPanel,
  isPrimaryPanel,
}: Props) => (
  <TopActionsContainer $isScanPanel={isPrimaryPanel}>
    <SwitchButtonContainer>
      <SwitchButton onPress={() => setIsPrimaryPanel(true)} $selected={isPrimaryPanel}>
        <SwitchButtonText $selected={isPrimaryPanel}>{leftButtonText}</SwitchButtonText>
      </SwitchButton>
      <SwitchButton
        onPress={() => {
          setIsPrimaryPanel(false);
        }}
        $selected={!isPrimaryPanel}
      >
        <SwitchButtonText $selected={!isPrimaryPanel}>{rightButtonText}</SwitchButtonText>
      </SwitchButton>
    </SwitchButtonContainer>
  </TopActionsContainer>
);
