import styled, { css } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { IStyledComponent } from 'styled-components';

// Constants
import { colors, spacing, typo, vars } from '../../../theme';

export const TouchableWrapper: (...args: Array<any>) => any = (Component): IStyledComponent<any, any> => styled(
  Component
)`
  width: 100%;
  border-radius: ${({ typeBorderRadius }) => typeBorderRadius || vars.borderRadius * 8}px;
  background-color: ${({ typeBackgroundColor }) => typeBackgroundColor || 'transparent'};
  ${({ typeBorderColor }) =>
    typeBorderColor &&
    css`
      border: 1px solid ${typeBorderColor};
    `}
  ${({ isFluid }) =>
    isFluid &&
    `
      width: 100%;
    `}
`;

export const InnerWrapper: IStyledComponent<any, any> = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: 100%;
`;

export const IconWrapper: IStyledComponent<any, any> = styled.View<{ $iconRight?: boolean; $iconPadding?: number }>`
  padding-right: ${({ $iconRight, $iconPadding = 10 }) => ($iconRight ? 0 : $iconPadding)}px;
  padding-left: ${({ $iconRight, $iconPadding = 10 }) => ($iconRight ? $iconPadding : 0)}px;
`;

export const DisabledWrapper: IStyledComponent<any, any> = styled.View`
  opacity: 0.2;
  width: 100%;
`;

export const BtnText: IStyledComponent<any, any> = styled.Text`
  font-weight: 700;
  font-size: ${typo.size.medium}px;
  line-height: 24px;
  font-family: ${typo.main.semiBold};
  color: ${({ typeLabelColor }) => typeLabelColor || colors.magicBlue};
  letter-spacing: ${typo.letterSpacing.loose}px;
`;

export const ContentWrapper: IStyledComponent<any, any> = styled(InnerWrapper)``;

export const CustomIndicator = styled.ActivityIndicator``;

export const TwoButtonWrapper: IStyledComponent<any, any> = styled.View`
  width: 100%;
  flex-direction: row;
  align-items: center;
  padding: 0 20px;
  justify-content: center;
  height: 70px;
  margin-bottom: ${({ isIphoneX }) => (isIphoneX() ? '35px' : '15px')};
`;

export const LeftWrapper: IStyledComponent<any, any> = styled.View`
  width: 50%;
  max-width: 50%;
  margin-right: 1%;
`;

export const RightWrapper: IStyledComponent<any, any> = styled.View`
  width: 50%;
  max-width: 50%;
  margin-left: 1%;
`;

export const Image = styled(FastImage)`
  width: 22px;
  height: 22px;
  margin-right: ${spacing.base}px;
`;
