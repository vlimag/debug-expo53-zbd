import styled, { css } from 'styled-components/native';

// Constants
import FastImage from '@d11/react-native-fast-image';
import { spacing, typo } from '../../theme';

// Components
import { AnimatedTouchable } from '../animated-touchable';

export const CardTextWrapper = styled.View`
  align-items: center;
  gap: 8px;
  flex-direction: row;
`;

export const CardText = styled.Text<{
  $small?: boolean;
  $bold: boolean;
  $noMargin: boolean;
  $italic: boolean;
}>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.regular};
  margin-top: 8px;

  ${({ $small }) =>
    $small &&
    css`
      font-size: ${typo.size.middle}px;
    `}

  ${({ $bold }) =>
    $bold &&
    css`
      font-family: ${typo.main.whyteBold};
    `}

  ${({ $italic }) =>
    $italic &&
    css`
      font-style: italic;
    `}

  ${({ $noMargin }) =>
    $noMargin &&
    css`
      margin: 0px;
    `}
`;

export const SmallCard = styled(AnimatedTouchable)<{ $row?: boolean }>`
  padding: 13px 14px 11px 14px;
  border-radius: ${spacing.base}px;
  flex-grow: 1;
  align-items: center;
  justify-content: flex-end;
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme?.colors.walletCards};
  min-width: 152px;
  max-height: 105px;

  ${({ $row }) =>
    $row &&
    css`
      flex-direction: row;
      justify-content: flex-start;
    `}
`;

export const CardTitle = styled.Text`
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
  margin-bottom: 11px;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-top: 21px;
`;

export const CardLeftIcon = styled(FastImage)`
  margin-right: 13px;
`;
