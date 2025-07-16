import styled from 'styled-components/native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Image } from 'react-native';

// Components
import { FeatureGameCard } from './feature-game-card';

// Utils
import { goToMedia } from '../../router/navigation-service';
import { filterCountry, filterDate, sortByPriority } from '../../utils/gaming/homepage-setting';

// Actions
import { clickMarketingCard } from '../../actions/mixpanel-specifics';

// Selectors
import { selectGames } from '../../selectors/games';

// Constants
import { spacing, typo } from '../../theme';
import { RESIZE_CONTAIN } from '../../constants/image';

// Hooks
import { usePreferences } from '../../hooks/query/usePreferences';

// Assets
import sparkle from '../../assets/images/title_sparkle.png';
import { useAppDispatch } from '../../hooks/redux';

const Wrapper = styled(Animated.View)`
  z-index: 5;
`;

const LabelWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 0 20px;
`;

const HeaderWrapper = styled.View`
  gap: ${spacing.base}px;
  flex-flow: row;
  align-items: center;
  justify-content: flex-start;
`;

const Header = styled.Text`
  font-size: ${typo.size.medium3}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.walletHeaderText};
`;

const CardsContainer = styled.ScrollView`
  padding-left: ${spacing.base * 3}px;
  margin-top: 20px;
`;

export const FeaturedGames = () => {
  const dispatch = useAppDispatch();
  const games = useSelector(selectGames);
  const { preferences, isLoading: isPrefLoading } = usePreferences();
  const [orderedGames, setOrderedGames] = useState([]);

  const handleCardClick = (item, index) => {
    goToMedia(item);
    dispatch(
      clickMarketingCard({
        tab: 'Games',
        order: index + 1,
        placement: 'Powered by ZBD',
        marketingCampaign: item.marketing_campaign,
      })
    );
  };

  useEffect(() => {
    if (games?.featuredHome && preferences?.country) {
      setOrderedGames(
        games.featuredHome
          .filter((game) => filterDate(game) && filterCountry(game, preferences.country))
          .sort(sortByPriority)
      );
    }
  }, [games.featuredHome, preferences?.country]);
  if (!orderedGames || isPrefLoading || !orderedGames.length) return null;
  return (
    <Wrapper entering={FadeInDown} exiting={FadeOutDown}>
      <LabelWrapper>
        <HeaderWrapper>
          <Image
            style={{
              width: 13,
              height: 13,
            }}
            resizeMode={RESIZE_CONTAIN}
            source={sparkle}
          />
          <Header>Powered by ZBD</Header>
        </HeaderWrapper>
      </LabelWrapper>
      <CardsContainer
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingRight: 20,
        }}
      >
        {orderedGames.map((item, index) => (
          <FeatureGameCard
            key={`featured-game-${index}`}
            lastItem={index === orderedGames.length - 1}
            title={item.title || ''}
            goToGame={() => handleCardClick(item, index)}
            imageUrl={item.image?.url || ''}
          />
        ))}
      </CardsContainer>
    </Wrapper>
  );
};
