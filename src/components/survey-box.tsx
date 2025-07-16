import React from 'react';
import { Text } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';

// Constants
import { typo, colors, spacing } from '../theme';
import { ICONS, REMIX } from '../constants/icons';
import { WEB_VIEW_ROUTE } from '../constants/routes';

// Components
import { Icon } from './icon';
import SvgImage from './svgImage';
import { AnimatedTouchable } from './animated-touchable';

// Utils
import { navigate } from '../router/navigation-service';

const Wrapper = styled(AnimatedTouchable)`
  margin-bottom: ${spacing.base * 2}px;
  background-color: ${({ theme }) => theme.colors.background6};
  border-radius: 8px;
`;

const StyledLinearGradient = styled(LinearGradient)`
  padding: 10px 20px;
  border-top-right-radius: 8px;
  border-top-left-radius: 8px;
  flex-direction: row;
  align-items: center;
`;

const InnerWrapper = styled.View`
  padding: 16px 20px;
  flex-direction: row;
  justify-content: space-between;
`;

const BottomWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  flex: 3;
`;

const Amount = styled.Text`
  font-size: 20px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Duration = styled.Text`
  font-size: 20px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type Props = {
  name: string;
  amount: number;
  duration: string;
  icon: string;
  uri: string;
  trackEvent: () => void;
};

export const SurveyBox = ({ name, amount, duration, icon, uri, trackEvent }: Props) => {
  const theme = useTheme();
  return (
    <Wrapper
      onPress={() => {
        trackEvent?.();
        navigate(WEB_VIEW_ROUTE, {
          uri,
        });
      }}
    >
      <StyledLinearGradient
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 0,
        }}
        colors={[colors.gradientStart, colors.gradientEnd]}
      >
        {icon && <SvgImage uri={icon} width={20} height={20} />}
        <Text
          style={{
            color: colors.white,
            marginLeft: spacing.base,
          }}
        >
          {name}
        </Text>
      </StyledLinearGradient>
      <InnerWrapper>
        <BottomWrapper>
          <Icon
            color={theme.colors.textPrimary}
            style={{
              marginRight: 5,
            }}
            size={18}
            name={ICONS.RMX_BITCOIN}
            type={REMIX}
          />
          <Amount>{amount} sats</Amount>
        </BottomWrapper>
        <Duration
          style={{
            flex: 2,
          }}
        >
          {duration}
          {' min'}
        </Duration>
      </InnerWrapper>
    </Wrapper>
  );
};
