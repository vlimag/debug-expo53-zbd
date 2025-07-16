/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
// Component
import { Icon } from '../icon';
import { AnimatedTouchable } from '../animated-touchable';

// Selectors
import { selectTheme } from '../../selectors/theme';

// Constants
import images from '../../theme/images';
import { ICONS, REMIX } from '../../constants/icons';
import { typo, spacing, vars, colors } from '../../theme';
import { RESIZE_CONTAIN, RESIZE_COVER } from '../../constants/image';

const ItemContainer = styled(AnimatedTouchable)`
  background-color: ${({ theme, $secBg }) => (!$secBg ? theme.colors.background5 : theme.colors.listItemBackground)};
  padding: ${spacing.base * 2}px;
  margin-top: ${({ $isFirst }) => ($isFirst ? spacing.base * 3 : 0)}px;
  border-radius: ${vars.borderRadius}px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.Image`
  width: 36px;
  height: 36px;
  border-radius: 200px;
  margin-right: ${spacing.base * 2}px;
`;

const InfoContainer = styled(Animated.View)`
  flex: 1;
`;

const TopInfoContainer = styled.View`
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
`;

const ItemTitle = styled.Text`
  font-family: ${typo.main.whyteBold};
  margin-right: ${spacing.base}px;
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const DescriptionLabel = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.tiny}px;
  color: ${({ theme }) => theme.colors.neutralText};
`;

const BadgeImage = styled(FastImage)`
  width: 18px;
  height: 18px;
`;

type Props = {
  isKnownProvider?: boolean;
  isLinked?: boolean;
  onPress: () => void;
  logo: string;
  isFirst?: boolean;
  isSuggested?: boolean;
  secBg?: boolean;
  title?: string;
  description?: string;
  hideRightIcon?: boolean;
  wrapperStyles?: Record<string, any>;
};

export const CashoutCard = ({
  isKnownProvider,
  isSuggested,
  isLinked,
  onPress,
  secBg,
  logo,
  isFirst,
  title,
  description,
  hideRightIcon,
  wrapperStyles = {},
}: Props) => {
  const theme = useSelector(selectTheme);
  return (
    <ItemContainer onPress={onPress} $isFirst={isFirst} $secBg={secBg} style={wrapperStyles}>
      {logo && (
        <Logo
          source={
            logo || {
              uri: '',
            }
          }
          resizeMode={RESIZE_COVER}
        />
      )}
      <InfoContainer entering={FadeInDown} exiting={FadeOut}>
        <TopInfoContainer>
          <ItemTitle>{title}</ItemTitle>
          {(isSuggested || isKnownProvider) && (
            <>
              <BadgeImage resizeMode={RESIZE_CONTAIN} source={images.suggestedBadge} />
            </>
          )}
        </TopInfoContainer>
        <DescriptionLabel>{description}</DescriptionLabel>
      </InfoContainer>
      {!hideRightIcon && (
        <Icon
          name={ICONS.RMX_FILLED_CIRCLE}
          type={REMIX}
          color={isLinked ? colors.green : theme.colors.neutralText2}
          size={14}
        />
      )}
    </ItemContainer>
  );
};
