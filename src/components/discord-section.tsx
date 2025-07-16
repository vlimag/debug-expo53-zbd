import React, { memo, useCallback, useMemo } from 'react';
import styled, { useTheme } from 'styled-components';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Linking } from 'react-native';

// Components
import { AnimatedTouchable } from './animated-touchable';
import { AutoResizeRemoteImage } from './image/dynamic-remote-image';
import { AutoResizeLocalImage } from './image/dynamic-local-image';

// Assets
import discordLight from '../assets/images/socials/discord-banner-2-light.png';
import discordDark from '../assets/images/socials/discord-banner-2-dark.png';

// Constants
import { spacing, vars } from '../theme';
import { LIGHT_THEME } from '../constants/themes';
import { DISCORD_URL } from '../constants/settings';

// Hooks
import { useScreen } from '../hooks/useScreen';

const Card = styled(Animated.View)`
  align-items: center;
  background-color: ${({ theme }) => theme.colors.background7};
  border-radius: ${vars.borderRadius}px;
  padding: ${spacing.base * 3}px 0 ${spacing.base * 2}px;
  margin: 0 ${spacing.base * 3}px;
`;

const openDiscord = () => Linking.openURL(DISCORD_URL);

export const DiscordSection = memo(
  ({
    communityData = [],
    enteringDelay,
  }: {
    communityData?: { image: { url: string }; link: string; order: number }[];
    enteringDelay?: number;
  }) => {
    const { screenWidth } = useScreen();
    const theme = useTheme();

    // Memoize the community data with sorted images to avoid re-sorting on every render
    const sortedCommunityData = useMemo(() => communityData?.sort((a, b) => a.order - b.order), [communityData]);

    const MemoizedImg = useCallback(
      ({
        data,
      }: {
        data: {
          image: { url: string };
          link: string;
        };
        index: number;
      }) => {
        const imageSource = useMemo(() => (data.image.url ? data.image.url : null), [data.image.url]);
        const openDataLink = useCallback(() => Linking.openURL(data.link), [data.link]);
        return (
          imageSource && (
            <AnimatedTouchable style={{ marginBottom: spacing.base * 2 }} activeOpacity={0.93} onPress={openDataLink}>
              <AutoResizeRemoteImage
                style={{ minHeight: 100 }}
                imageUrl={imageSource}
                width={screenWidth - spacing.base * 10}
              />
            </AnimatedTouchable>
          )
        );
      },
      []
    );
    return (
      <Card entering={FadeInDown.delay(enteringDelay || 100)}>
        {sortedCommunityData?.map((data, index) => (
          <MemoizedImg key={index} data={data} index={index} />
        ))}
        <AnimatedTouchable
          style={{ alignItems: 'center', justifyContent: 'center' }}
          activeOpacity={0.93}
          onPress={openDiscord}
        >
          <AutoResizeLocalImage
            width={screenWidth - spacing.base * 12}
            imageSource={theme.type === LIGHT_THEME ? discordLight : discordDark}
          />
        </AnimatedTouchable>
      </Card>
    );
  }
);
