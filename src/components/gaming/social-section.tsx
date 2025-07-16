import React from 'react';
import styled, { useTheme } from 'styled-components/native';

// Components
import { AnimatedTouchable } from '../animated-touchable';

// Utils
import { navigate } from '../../router/navigation-service';

// Constants
import { spacing, typo } from '../../theme';
import { WEB_VIEW_ROUTE } from '../../constants/routes';
import { DISCORD_URL, IG_URL, TIKTOK_URL, X_URL } from '../../constants/settings';
import { RESIZE_CONTAIN } from '../../constants/image';

// Assets
import discord from '../../assets/images/socials/discord.png';
import tiktok from '../../assets/images/socials/tiktok.png';
import x from '../../assets/images/socials/x.png';
import ig from '../../assets/images/socials/instagram.png';

const Wrapper = styled.View`
  margin: 0px ${spacing.base * 3}px;
  padding-bottom: 80px;
`;

const DiscordText = styled.Text`
  color: ${({ theme }) => theme.colors.walletHeaderText};
  font-family: ${typo.main.whyteRegular};
  font-size: 28px;
  text-align: center;
  line-height: 30px;
  padding-top: 15px;
`;

const SocialIcons = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  margin: 20px 0px;
`;

const SocialIcon = styled.Image`
  width: 45px;
  height: 45px;
  margin: 0px 5px;
`;

export const SocialSection = () => {
  const goToUrl = (uri, title) =>
    navigate(WEB_VIEW_ROUTE, {
      uri,
      title,
    });

  const theme = useTheme();
  return (
    <Wrapper>
      <DiscordText theme={theme}>Join Our Gaming{'\n'}Community</DiscordText>
      <SocialIcons>
        <AnimatedTouchable onPress={() => goToUrl(DISCORD_URL, 'ZBD Discord')}>
          <SocialIcon resizeMode={RESIZE_CONTAIN} source={discord} />
        </AnimatedTouchable>
        <AnimatedTouchable onPress={() => goToUrl(TIKTOK_URL, 'ZBD Tiktok')}>
          <SocialIcon resizeMode={RESIZE_CONTAIN} source={tiktok} />
        </AnimatedTouchable>
        <AnimatedTouchable onPress={() => goToUrl(X_URL, 'ZBD X')}>
          <SocialIcon resizeMode={RESIZE_CONTAIN} source={x} />
        </AnimatedTouchable>
        <AnimatedTouchable onPress={() => goToUrl(IG_URL, 'ZBD Instagram')}>
          <SocialIcon resizeMode={RESIZE_CONTAIN} source={ig} />
        </AnimatedTouchable>
      </SocialIcons>
    </Wrapper>
  );
};
