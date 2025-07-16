/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo, useCallback, useEffect, useState } from 'react';
import { FlatList, Linking } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import { GAMING_BTN_TOP_GAMES } from '../constants/tests';
import { AnimatedTouchable } from '../components/animated-touchable';

// Constants
import { ICONS } from '../constants/icons';
import { spacing, colors } from '../theme';
import { LIGHT_THEME } from '../constants/themes';

// Components
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { Icon } from '../components/icon';

// Hooks
import { usePreferences } from '../hooks/query/usePreferences';
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

// Selectors
import { selectGames } from '../selectors/games';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goToUrl } from '../router/navigation-service';

// Actions
import { clickMarketingCard } from '../actions/mixpanel-specifics';
import { fetchAllGames } from '../actions/games';

// Types
import { GamesRootType } from '../types/games';

const CARD_MARGIN = 15;
const PADDING = 20;
const ListContainer = styled.View`
  flex: 1;
  padding: ${PADDING}px;
  margin-bottom: 75px;
  margin-top: 10px;
  min-height: 525px;
`;

const Wrapper = styled.View<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => ($screenWidth - PADDING * 2 - CARD_MARGIN * 2) / 3}px;
  margin-bottom: 20px;
  overflow: hidden;
`;

const Title = styled(PrimaryLabel)`
  font-size: 12px;
  width: 100%;
  margin-top: 10px;
`;

const TopGameCardImage = styled(FastImage)<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 12px;
`;

const SeeMoreButtonWrapper = styled.Pressable`
  border: 1px solid ${colors.dark};
  width: 160px;
  padding: ${spacing.base}px;
  margin: 0 auto;
  justify-content: center;
  align-items: center;
  flex-flow: row;
  border-radius: 28px;
  gap: 4px;
  height: 37px;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? 'transparent' : '#424550')};
`;

export const ZBDPoweredGames = memo(() => {
  const { screenWidth } = useScreen();
  const theme = useTheme();
  const [cardWidth, setCardWidth] = useState<number>(0);
  const { preferences } = usePreferences();
  const [filtered, setFiltered] = useState([]);
  const [list, setList] = useState([]);
  const [limit, setLimit] = useState<number>(9);
  const games: GamesRootType = useSelector(selectGames);
  const dispatch = useAppDispatch();
  useAndroidBackButton();

  useEffect(() => {
    if (!games?.all) {
      dispatch(fetchAllGames());
      return;
    }

    const filtered = games.all.filter(
      (item) => item.country?.label === 'All' || item.country?.label === preferences?.country
    );
    setFiltered(filtered);
    setList(filtered.slice(0, limit));
  }, [games, limit]);

  const renderMoreButton = useCallback(() => {
    if (filtered.length < limit || filtered.length === 0) return null;
    return (
      <SeeMoreButtonWrapper onPress={() => setLimit(limit + 9)}>
        <PrimaryLabel>See More Games</PrimaryLabel>
        <Icon size={18} name={ICONS.CHEVRON_DOWN} color={theme.type === LIGHT_THEME ? colors.dark : colors.white} />
      </SeeMoreButtonWrapper>
    );
  }, [limit, filtered, theme.type]);

  const goToGame = (item, index) => {
    dispatch(
      clickMarketingCard({
        tab: 'Games',
        order: index + 1,
        placement: 'All Apps',
        marketingCampaign: item.marketing_campaign,
      })
    );
    return item.open_external_browser
      ? Linking.openURL(item.android_redirect_url)
      : goToUrl(item.android_redirect_url, item.title);
  };

  const onLayout = (event) => {
    if (cardWidth === 0) {
      const { width } = event.nativeEvent.layout;
      setCardWidth((width - PADDING * 2 - CARD_MARGIN * 2) / 3);
    }
  };

  if (!list.length) return null;

  const renderItem = ({ item, index }) => {
    return (
      <Wrapper $screenWidth={screenWidth} index={index} testID={GAMING_BTN_TOP_GAMES}>
        {!!item.image?.url && (
          <AnimatedTouchable onPress={() => goToGame(item, index)}>
            <TopGameCardImage
              $size={cardWidth}
              resizeMode="contain"
              source={{
                uri: item.image.url,
              }}
            />
          </AnimatedTouchable>
        )}
        <Title>{item.title}</Title>
      </Wrapper>
    );
  };

  return (
    <ListContainer onLayout={onLayout}>
      <FlatList
        data={list}
        renderItem={renderItem}
        keyExtractor={(item) => item.title}
        numColumns={3}
        columnWrapperStyle={{ gap: CARD_MARGIN }}
        scrollEnabled={false}
      />
      {renderMoreButton()}
    </ListContainer>
  );
});
