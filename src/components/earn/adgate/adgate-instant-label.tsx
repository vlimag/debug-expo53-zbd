import React, { ReactNode, useMemo, useState } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import styled from 'styled-components/native';
import { StyleProp, ViewStyle } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';

// Constants
import { colors, typo } from '../../../theme';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { AdgateInstantModal } from './instant-payment-modal';

const DefaultWrapper = styled.TouchableOpacity`
  position: absolute;
  top: -8px;
`;

const InstantLabelAnimatedWrapper = styled(Animated.View)`
  background-color: ${colors.darkBlue};
  padding: 1px 10px;
  border-radius: 20px;
`;

const InstantLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.nano}px;
  color: ${colors.white};
`;

type Props = {
  children?: ReactNode;
  wrapperStyle?: StyleProp<ViewStyle>;
};

export const AdgateInstantLabel = ({ wrapperStyle, children }: Props) => {
  const [isVisible, setIsVisible] = useState(false);

  const defaultComponent = useMemo(
    () => (
      <DefaultWrapper style={wrapperStyle} onPress={() => setIsVisible(true)}>
        <InstantLabelAnimatedWrapper entering={FadeInDown.delay(200).damping(50)}>
          <InstantLabel>Now with Instant Confirmations</InstantLabel>
        </InstantLabelAnimatedWrapper>
      </DefaultWrapper>
    ),
    []
  );

  return (
    <>
      {children ? <TouchableOpacity onPress={() => setIsVisible(true)}>{children}</TouchableOpacity> : defaultComponent}
      <AdgateInstantModal isVisible={isVisible} onClose={() => setIsVisible(false)} />
    </>
  );
};
