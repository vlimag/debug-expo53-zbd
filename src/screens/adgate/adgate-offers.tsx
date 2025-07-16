/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import styled from 'styled-components/native';
import { View, Image, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { debounce } from 'lodash';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { TopPadding } from '../../components/atoms/top-padding';
import { Switch } from '../../components/atoms/switch';
import { CoinLoader } from '../../components/common/coin-loader';
import { AdgateOfferItem } from '../../components/earn/adgate/adgate-offer-item';
import { Icon } from '../../components/icon';

// Constants
import { ICONS } from '../../constants/icons';
import { colors, spacing } from '../../theme';
import { ADGATE_OFFERS_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { ADGATE_SCREEN_SWITCH_OPTIONS } from '../../constants/adgate';

// Types
import type { AdgateOffer } from '../../types/earn/adgate';

// Hooks
import useDynamicLocalImageHeight from '../../hooks/useDynamicImageHeight';
import { useAdgateOffers } from '../../hooks/query/useAdgateOffers';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';
import { useScreen } from '../../hooks/useScreen';

// Utils
import { goBack } from '../../router/navigation-service';

// Assets
import screenBg from '../../assets/images/earn/adgate-offers-bg.png';

const BgWrapper = styled.View`
  position: absolute;
`;

const HeaderContainer = styled.View`
  justify-content: center;
  align-items: center;
  padding: 25px 0;
`;

const ListContainer = styled.View<{ $screenHeight: number }>`
  height: ${({ $screenHeight }) => $screenHeight - 210}px;
  margin: 5px 25px;
`;

const SwitchWrapper = styled.View`
  margin-top: 30px;
  margin-bottom: 15px;
`;

const EmptyWrapper = styled.View`
  padding: ${spacing.base * 4}px;
  align-items: center;
  width: 100%;
  background-color: #fff;
  border-radius: ${spacing.base}px;
  min-height: 100px;
  justify-content: center;
`;

const EmptyDesc = styled(PrimaryLabel)`
  color: ${colors.dark};
`;

const SortByWrapper = styled.View`
  flex-flow: row;
  gap: ${spacing.base}px;
  justify-content: center;
  align-items: center;
  height: 20px;
`;

const SortByLabel = styled(PrimaryLabel)`
  color: ${colors.white};
`;

const SortByAction = styled.Pressable`
  flex-flow: row;
  justify-content: center;
  align-items: center;
`;

const SortByActionLabel = styled(PrimaryLabel)`
  color: ${colors.white};
  font-weight: bold;
`;

const ListFooterComponent = styled.View`
  height: 25px;
`;

const SORT_OPTIONS = {
  EARNING: 'Highest Earning',
  RANK: 'For you',
};

const FILTER_OPTIONS = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  ALL: 'All',
};

export const AdgateOffersScreen = ({ route }: { route: Record<string, any> }) => {
  const { screenWidth, screenHeight } = useScreen();
  const { switchOption } = route.params || {};
  const [switchOptionActive, setSwitchOptionActive] = useState(switchOption || ADGATE_SCREEN_SWITCH_OPTIONS.NEW_GAMES);
  const [offers, setOffers] = useState<AdgateOffer[]>(undefined);
  const [sortOption, setSortOption] = useState(SORT_OPTIONS.RANK);
  const [filterOption, setFilterOption] = useState(FILTER_OPTIONS.ALL);
  const bgHeight = useDynamicLocalImageHeight(screenBg, screenWidth);
  useAndroidBackButton();
  const continue_playing = useMemo(() => {
    switch (switchOptionActive) {
      case ADGATE_SCREEN_SWITCH_OPTIONS.IN_PROGRESS:
        return true;
      case ADGATE_SCREEN_SWITCH_OPTIONS.COMPLETED:
        return false;
      case ADGATE_SCREEN_SWITCH_OPTIONS.NEW_GAMES:
        setSortOption(SORT_OPTIONS.RANK);
        return undefined;
      default:
        return undefined;
    }
  }, [switchOptionActive]);

  const { data: offersData, isFetching, refetch: handleRefresh } = useAdgateOffers(continue_playing);
  const { adgateData } = useLaunchDataAuth();

  const adgateInstantIsActive = adgateData?.data?.instantPayment?.isActive;

  useEffect(() => {
    setOffers(offersData && 'offers' in offersData && Array.isArray(offersData.offers) ? offersData.offers : []);
  }, [offersData]);

  const changeSortField = useCallback(() => {
    if (offers === undefined) return;
    const newSortedOffers = [...offers];
    if (sortOption === SORT_OPTIONS.RANK) {
      setSortOption(SORT_OPTIONS.EARNING);
      newSortedOffers.sort((a, b) => b.total_points - a.total_points);
    } else {
      setSortOption(SORT_OPTIONS.RANK);
      newSortedOffers.sort((a, b) => a.rank - b.rank);
    }
    setOffers(newSortedOffers);
  }, [offers, sortOption]);

  const changeFilterField = useCallback(() => {
    if (offersData?.offers === undefined || !Array.isArray(offersData?.offers)) return;

    let newFilteredOffers;

    switch (filterOption) {
      case FILTER_OPTIONS.ALL:
        setFilterOption(FILTER_OPTIONS.COMPLETED);
        newFilteredOffers = offersData.offers.filter((item) => item.completed);
        break;
      case FILTER_OPTIONS.COMPLETED:
        setFilterOption(FILTER_OPTIONS.PENDING);
        newFilteredOffers = offersData.offers.filter((item) => !item.completed);
        break;
      case FILTER_OPTIONS.PENDING:
        setFilterOption(FILTER_OPTIONS.ALL);
        newFilteredOffers = [...offersData.offers];
        break;
      default:
        newFilteredOffers = [...offersData.offers];
    }

    setOffers(newFilteredOffers);
  }, [filterOption, offersData?.offers]);

  const List = useCallback(
    () => (
      <ListContainer $screenHeight={screenHeight}>
        {offers === undefined && isFetching ? (
          <CoinLoader marginTop={200} />
        ) : (
          <FlashList
            refreshControl={
              <RefreshControl tintColor={colors.white} refreshing={isFetching} onRefresh={handleRefresh} />
            }
            keyExtractor={(item) => String(item?.id || item?.offer_id)}
            data={offers || []}
            renderItem={({ item }) => (
              <AdgateOfferItem instantPayment={adgateInstantIsActive} item={item} location={switchOptionActive} />
            )}
            ListEmptyComponent={() => (
              <EmptyWrapper>
                <EmptyDesc>Your offers will be shown here</EmptyDesc>
              </EmptyWrapper>
            )}
            onEndReachedThreshold={0.8}
            removeClippedSubviews
            overScrollMode="never"
            estimatedItemSize={125}
            ListFooterComponent={() => <ListFooterComponent />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </ListContainer>
    ),
    [isFetching, offers, sortOption, adgateInstantIsActive]
  );

  const debouncedSetSwitchOptionActive = useCallback(debounce(setSwitchOptionActive, 500), []);

  return (
    <ScreenWrapperContainer testID={ADGATE_OFFERS_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        title="AdGate"
        titleColor={colors.white}
        leftIconColor={colors.white}
        isTransparentBackground
        RightComp={() => (
          <View
            style={{
              width: 25,
            }}
          />
        )}
      />
      <BgWrapper>
        <Image
          style={{
            width: screenWidth,
            height: bgHeight,
          }}
          source={screenBg}
        />
      </BgWrapper>
      <TopPadding />
      <HeaderContainer>
        <SwitchWrapper>
          <Switch
            initialActive={
              switchOptionActive ? Object.values(ADGATE_SCREEN_SWITCH_OPTIONS).indexOf(switchOptionActive) : undefined
            }
            options={Object.values(ADGATE_SCREEN_SWITCH_OPTIONS)}
            onActiveChange={debouncedSetSwitchOptionActive}
          />
        </SwitchWrapper>
        <SortByWrapper>
          {continue_playing === undefined && (
            <>
              <SortByLabel>Sort By:</SortByLabel>
              <SortByAction onPress={changeSortField}>
                <SortByActionLabel>{sortOption}</SortByActionLabel>
                <Icon name={ICONS.CHEVRON_DOWN} color={colors.white} size={18} />
              </SortByAction>
            </>
          )}
          {continue_playing === false && (
            <>
              <SortByLabel>Filter By:</SortByLabel>
              <SortByAction onPress={changeFilterField}>
                <SortByActionLabel>{filterOption}</SortByActionLabel>
                <Icon name={ICONS.CHEVRON_DOWN} color={colors.white} size={18} />
              </SortByAction>
            </>
          )}
        </SortByWrapper>
      </HeaderContainer>
      <List />
    </ScreenWrapperContainer>
  );
};
