import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { PrimaryLabel } from '../../../atoms/styled-atoms/styled';

// Constants
import { colors, typo, spacing, vars } from '../../../../theme';
import { LIGHT_THEME } from '../../../../constants/themes';

export const BrandLogoWrapper = styled.View`
  width: 70px;
  height: 70px;
  border-radius: 70px;
  overflow: hidden;
  margin-right: ${spacing.base * 1.5}px;
  margin-top: -40px;
  background-color: ${colors.white};
  border: 1px;
  border-color: ${colors.veryLightBorder};
  justify-content: center;
  align-items: center;
`;

export const DetailsWrapper = styled.View`
  margin: 0 ${spacing.base * 2.5}px ${spacing.base * 2.5}px;
`;

export const DetailsBody = styled.View`
  border-radius: ${vars.borderRadius}px;
  padding: ${spacing.regular}px;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.offDark3)};
  gap: ${spacing.base * 2}px;
`;

export const HeaderContainer = styled.View`
  padding: 0 0 40px 0;
  z-index: 25;
  align-items: center;
  gap: ${spacing.regular}px;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.dark)};
  width: 100%;
`;

export const BrandLargeImage = styled(FastImage)`
  width: 100%;
  height: 90px;
  background: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.dark)};
`;

export const StatusWrapper = styled.View`
  flex-flow: row;
  gap: 4px;
  justify-content: center;
  align-items: center;
`;

export const StatusText = styled(PrimaryLabel)`
  text-transform: capitalize;
  font-size: ${typo.size.tiny}px;
`;

export const StatusIconWrapper = styled.View<{ $background: string }>`
  background: ${({ $background }) => $background};
  border-radius: 50px;
  width: 19px;
  height: 19px;
  justify-content: center;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.textPrimary};
  border-color: ${colors.dark};
`;
