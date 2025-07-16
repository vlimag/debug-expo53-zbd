import styled from 'styled-components/native';
import { typo } from '../../../theme';

export const PrimaryLabel = styled.Text<{ $fontSize: number; $color?: string }>`
  color: ${({ theme, $color }) => $color || theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${({ $fontSize }) => $fontSize || typo.size.middle}px;
`;

export const BoldLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
`;

export const RowContainer = styled.View`
  flex-direction: row;
`;

export const SliderBlockWrapper = styled.View`
  width: 100%;
  height: 100%;
  position: absolute;
  background-color: transparent;
  z-index: 99;
  ${({ $disabled }) =>
    $disabled &&
    `
    pointer-events: none;
    opacity: 0.5;
  `}
`;

export const NonClickableWrapper = styled.View`
  ${({ $enabled }) => $enabled && `pointer-events: none;`}
`;
