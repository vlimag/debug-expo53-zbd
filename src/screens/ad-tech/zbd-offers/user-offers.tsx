import React, { useEffect, useMemo, useState, useCallback, useContext, memo } from 'react';
import {
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import { useIsFocused } from '@react-navigation/native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useTheme } from 'styled-components';

// Components
import { Button } from '../../../components/atoms/button';
import { ExpandableMenu } from '../../../components/expandable-menu';
import { BoldLabel, PrimaryLabel } from '../../../components/atoms/styled-atoms/styled';
import { ZbdOfferBannerCard } from '../../../components/earn/quests/zbd-offers/zbd-offer-card';
import { Skeleton } from '../../../components/atoms/skeleton';

// Hooks
import { useUserEarnings } from '../../../hooks/query/zbd-offers/useUserEarnings';
import { useUserOffers } from '../../../hooks/query/zbd-offers/useUserOffers';
import { useOnOfferClick } from '../../../hooks/query/zbd-offers/useOnOfferClick';

// Constants
import { ICONS, REMIX } from '../../../constants/icons';
import { isAndroid } from '../../../constants/is-platform';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { TRANSPARENT_BUTTON } from '../../../constants/buttons';
import { colors, spacing, typo } from '../../../theme';

// Hooks
import { useScreen } from '../../../hooks/useScreen';
import { ACTIVITY_ROUTE, SUPPORT_MENU } from '../../../constants/routes';
import { USER_OFFERS_SCREEN_ID } from '../../../constants/tests';

// Utils
import { navigate } from '../../../router/navigation-service';
import { formatSats, getCurrencySymbol } from '../../../utils/amounts';

// Context
import { TabScrollContext } from '../../../router/quests-navigator';

// Selectors
import { selectPreferredCurrencyISOCode, selectWalletUsdToCurrencyRate } from '../../../selectors/wallet';

// Types
import { UserOffersCategoriesEnum, UserOffersSortEnum } from '../../../types/earn/zbd-offers';

// Assets
import btcCoins from '../../../assets/images/earn/coins3.png';

const FILTER_WIDTH = 45;
const MENU_ITEM_HEIGHT = 50;

export const sortOptions = [
  UserOffersSortEnum.AllQuests,
  UserOffersSortEnum.HighestReward,
  UserOffersSortEnum.LowestReward,
  UserOffersSortEnum.Newest,
  UserOffersSortEnum.Oldest,
];

const StyledScrollView = styled(ScrollView).attrs({
  nestedScrollEnabled: true,
})`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

const EarningsHeaderContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  padding: ${spacing.base}px ${spacing.base * 2}px;
  margin: ${spacing.base * 2}px ${spacing.base * 2}px 0;
  border-radius: 12px;
`;

const PendingText = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.neutralText3};
  font-size: 14px;
`;

const QuestsTitle = styled(BoldLabel)`
  margin-top: ${spacing.base * 2}px;
  font-size: 18px;
`;

const EmptyViewContainer = styled.View`
  margin-top: 30px;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled(PrimaryLabel)`
  color: ${colors.lightGray4};
  font-size: 16px;
`;

const EarningsInfo = styled.View`
  flex-direction: row;
  align-items: stretch;
`;

const EarningsInnerInfoWrapper = styled.View`
  flex: 1;
  flex-direction: column;
`;

const EarningImg = styled.Image`
  width: 33px;
  height: 40px;
  margin-right: 8px;
  margin-top: 4px;
`;

const EarningsBottomRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: -5px;
`;

const EarningsSats = styled(BoldLabel)`
  font-size: ${typo.size.large}px;
`;

const EarningsTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.medium2}px;
`;

const EarningsFiat = styled(PrimaryLabel)`
  font-size: 12px;
`;

const FilteringContainer = styled.View`
  margin: ${spacing.base * 2}px 0;
  height: 40px;
  position: relative;
  z-index: 999;
`;

const FooterContainer = styled(Animated.View)`
  margin: ${spacing.base * 2}px 0 ${spacing.base * 6}px;
  align-items: center;
`;

const FooterLink = styled(PrimaryLabel)`
  font-size: 14px;
  margin-top: 12px;
`;

const FooterText = styled(PrimaryLabel)`
  font-size: 14px;
  text-align: center;
`;

const OfferCardWrapper = styled.View`
  position: relative;
  z-index: -1;
  margin: 0 ${spacing.base * 3}px ${spacing.base * 2}px;
`;

const Link = styled(BoldLabel)`
  text-decoration: underline;
`;

const FindQuestLabel = styled(PrimaryLabel)`
  margin-top: 8px;
  color: ${colors.magicBlue};
`;

type HeaderProps = {
  handleMenuHeight: number;
  isMenuOpen: boolean;
  isCategoryMenuOpen: boolean;
  setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsCategoryMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCategory: UserOffersCategoriesEnum | null;
  setSelectedCategory: React.Dispatch<React.SetStateAction<UserOffersCategoriesEnum | null>>;
  userOffersCategories?: UserOffersCategoriesEnum[];
  userEarningsData?: any;
  isLoadingUserEarnings: boolean;
  screenWidth: number;
  userOffersTotal: number;
  isLoadingUserOffers: boolean;
  userOffersFilteredAndSorted?: any[];
  toggleQuestsTab: () => void;
  usdToCurrencyRate: number;
  preferredCurrencyISOCode: string;
  selectedSort: UserOffersSortEnum | null;
  setSelectedSort: (value: UserOffersSortEnum | null) => void;
};

const UserOffersHeader: React.FC<HeaderProps> = memo(
  ({
    handleMenuHeight,
    isMenuOpen,
    isCategoryMenuOpen,
    setIsMenuOpen,
    setIsCategoryMenuOpen,
    selectedCategory,
    setSelectedCategory,
    userOffersCategories,
    userEarningsData,
    isLoadingUserEarnings,
    userOffersTotal,
    isLoadingUserOffers,
    userOffersFilteredAndSorted,
    toggleQuestsTab,
    usdToCurrencyRate,
    preferredCurrencyISOCode,
    selectedSort,
    setSelectedSort,
    screenWidth,
  }) => {
    const categorySelectionWidth = screenWidth - spacing.base * 8 - FILTER_WIDTH;

    return (
      <>
        {isLoadingUserEarnings ? (
          <Skeleton amount={3} marginTop={spacing.base * 3} gap={spacing.base * 2.5} />
        ) : (
          <>
            <EarningsHeaderContainer>
              <>
                <EarningsTitle>All-Time Earnings</EarningsTitle>
                <EarningsInfo>
                  <EarningImg source={btcCoins} resizeMode={RESIZE_CONTAIN} />
                  <EarningsInnerInfoWrapper>
                    <PrimaryLabel>
                      <EarningsSats>{formatSats(userEarningsData?.totalEarnings ?? 0)}</EarningsSats> sats
                    </PrimaryLabel>
                    <EarningsBottomRow>
                      <EarningsFiat>
                        {`${getCurrencySymbol({ code: preferredCurrencyISOCode })}${(
                          parseFloat(userEarningsData?.totalEarningsUsd) * usdToCurrencyRate
                        ).toFixed(2)}`}
                      </EarningsFiat>
                      <PendingText>Pending: {formatSats(userEarningsData?.pendingEarnings ?? 0)} sats</PendingText>
                    </EarningsBottomRow>
                  </EarningsInnerInfoWrapper>
                </EarningsInfo>
              </>
            </EarningsHeaderContainer>

            <View style={{ marginHorizontal: spacing.base * 3 }}>
              <QuestsTitle>Your Quests</QuestsTitle>

              <FilteringContainer style={{ height: handleMenuHeight }}>
                <ExpandableMenu
                  showRightIcon
                  showSelectedOption
                  rightIconName={ICONS.CHEVRON_DOWN}
                  containerStyle={{ left: 0, right: 'auto' }}
                  onToggle={() => setIsMenuOpen(false)} // close the other menu
                  selectItem={(category: UserOffersCategoriesEnum) => {
                    setSelectedCategory(category);
                    setIsCategoryMenuOpen(false);
                  }}
                  menuItems={userOffersCategories || []}
                  selectedOption={selectedCategory}
                  isOpen={isCategoryMenuOpen}
                  setIsOpen={setIsCategoryMenuOpen}
                  menuDimensions={{
                    startWidth: screenWidth - spacing.base * 8 - FILTER_WIDTH,
                    endWidth: screenWidth - spacing.base * 8 - FILTER_WIDTH,
                    endHeight: Math.min(MENU_ITEM_HEIGHT * (userOffersCategories?.length || 0), 300),
                  }}
                />

                <ExpandableMenu
                  showRightIcon
                  onToggle={() => setIsCategoryMenuOpen(false)} // close the other menu
                  isOpen={isMenuOpen}
                  setIsOpen={setIsMenuOpen}
                  selectItem={(sort: UserOffersSortEnum) => {
                    setSelectedSort(sort);
                    setIsMenuOpen(false);
                  }}
                  selectedOption={selectedSort}
                  menuItems={sortOptions}
                  rightIconName={ICONS.RMX_FILTER}
                  rightIconType={REMIX}
                  rightIconStyle={{ marginLeft: 3 }}
                  menuDimensions={{
                    startWidth: FILTER_WIDTH,
                    endWidth: categorySelectionWidth,
                    endHeight: Math.min(MENU_ITEM_HEIGHT * sortOptions.length, 300),
                  }}
                />
              </FilteringContainer>

              {/* Negative margin for styling trick */}
              <View style={{ marginTop: -handleMenuHeight + 40 }} />

              {/* Empty State if no data (and not loading) */}
              {!isLoadingUserOffers && !userOffersFilteredAndSorted?.length && (
                <EmptyViewContainer>
                  <EmptyText>
                    {userOffersTotal ? 'No ongoing quests with the selected filters.' : 'You have no ongoing quests.'}
                  </EmptyText>
                  {!userOffersTotal && (
                    <TouchableOpacity onPress={toggleQuestsTab}>
                      <FindQuestLabel>Find a quest now!</FindQuestLabel>
                    </TouchableOpacity>
                  )}
                </EmptyViewContainer>
              )}
            </View>
          </>
        )}
      </>
    );
  }
);

export const UserOffersScreen = memo(() => {
  const { screenWidth } = useScreen();
  // Calculate category selection width based on screen dimensions

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<UserOffersCategoriesEnum | null>(
    UserOffersCategoriesEnum.All
  );
  const isFocused = useIsFocused();
  const theme = useTheme();
  const onClick = useOnOfferClick();
  const [selectedSort, setSelectedSort] = useState<UserOffersSortEnum | null>(UserOffersSortEnum.AllQuests);
  const [currentLenght, setCurrentLength] = useState(0);

  const usdToCurrencyRate = useSelector(selectWalletUsdToCurrencyRate);
  const preferredCurrencyISOCode = useSelector(selectPreferredCurrencyISOCode);

  const {
    userOffersFilteredAndSorted,
    userOffersCategories,
    isLoadingUserOffers,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    userOffersTotal,
  } = useUserOffers({
    searchParams: {
      userOfferCategory: selectedCategory === UserOffersCategoriesEnum.All ? null : selectedCategory,
      userOfferSort: selectedSort,
    },
  });

  const { isLoadingUserEarnings, data: userEarningsData } = useUserEarnings({
    selectedUserOffers: true,
  });

  useEffect(() => {
    if (!selectedCategory && userOffersCategories?.length) {
      setSelectedCategory(userOffersCategories[0]);
    }
  }, [userOffersCategories]);

  useEffect(() => {
    setCurrentLength((userOffersFilteredAndSorted || []).length || 0);
  }, [userOffersFilteredAndSorted]);

  const toggleQuestsTab = () => {
    navigate('AllOffers');
  };

  // Manage the dynamic height for ExpandableMenu
  const handleMenuHeight = useMemo(() => {
    if (isAndroid) {
      if (isCategoryMenuOpen) {
        return Math.min(MENU_ITEM_HEIGHT * (userOffersCategories?.length || 0), 300);
      }
      if (isMenuOpen) {
        return Math.min(MENU_ITEM_HEIGHT * sortOptions.length, 300);
      }
    }
    return 40;
  }, [isMenuOpen, isCategoryMenuOpen, userOffersCategories]);

  const { onScroll, onScrollBeginDrag, onScrollEndDrag } = useContext(TabScrollContext);

  // Infinite scroll: detect when near bottom
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;

    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 15;

    onScroll?.(offsetY, isAtBottom);

    const isNearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
    if (isNearBottom && !isFetchingNextPage && hasNextPage) {
      fetchNextPage?.();
    }
  };

  const handleScrollBeginDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;
    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 25;

    onScrollBeginDrag?.(offsetY, isAtBottom);
  };

  const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;
    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 25;

    onScrollEndDrag?.(offsetY, isAtBottom);
  };

  const renderUserOfferItem = useCallback(
    (item: any) => {
      return (
        <OfferCardWrapper key={item.id} pointerEvents={isMenuOpen || isCategoryMenuOpen ? 'none' : 'auto'}>
          <ZbdOfferBannerCard onOfferClick={() => onClick({ offer: item })} offer={item} isUserOffer />
        </OfferCardWrapper>
      );
    },
    [isMenuOpen, isCategoryMenuOpen]
  );

  return (
    <StyledScrollView
      testID={USER_OFFERS_SCREEN_ID}
      contentContainerStyle={{ flexGrow: 1 }}
      scrollEnabled={!isMenuOpen && !isCategoryMenuOpen}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      onScrollBeginDrag={handleScrollBeginDrag}
      onScrollEndDrag={handleScrollEndDrag}
      scrollEventThrottle={16}
    >
      <UserOffersHeader
        handleMenuHeight={handleMenuHeight}
        isMenuOpen={isMenuOpen}
        isCategoryMenuOpen={isCategoryMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        setIsCategoryMenuOpen={setIsCategoryMenuOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        userOffersCategories={userOffersCategories}
        userEarningsData={userEarningsData}
        isLoadingUserEarnings={isLoadingUserEarnings}
        userOffersTotal={userOffersTotal}
        isLoadingUserOffers={isLoadingUserOffers}
        userOffersFilteredAndSorted={userOffersFilteredAndSorted}
        toggleQuestsTab={toggleQuestsTab}
        usdToCurrencyRate={usdToCurrencyRate}
        preferredCurrencyISOCode={preferredCurrencyISOCode}
        selectedSort={selectedSort}
        setSelectedSort={setSelectedSort}
        screenWidth={screenWidth}
      />

      {isLoadingUserOffers || isLoadingUserEarnings ? (
        <Skeleton amount={currentLenght} marginTop={spacing.base} gap={spacing.base * 2.5} />
      ) : (
        !!userOffersFilteredAndSorted?.length && userOffersFilteredAndSorted.map(renderUserOfferItem)
      )}

      {isFetchingNextPage && <ActivityIndicator style={{ margin: spacing.base * 2 }} size="small" color="#888" />}
      {!isLoadingUserOffers && !isLoadingUserEarnings && (
        <FooterContainer entering={FadeInUp} exiting={FadeOutUp}>
          <FooterText>
            Looking for quests older than 60 days?
            {'\n'}
            View your <Link onPress={() => navigate(ACTIVITY_ROUTE, { stack: true })}>payout history</Link>.
          </FooterText>
          <FooterLink>Having trouble?</FooterLink>
          <Button
            onPress={() => navigate(SUPPORT_MENU)}
            type={TRANSPARENT_BUTTON}
            label="Contact Support →"
            labelStyles={{ color: theme.colors.textPrimary, fontSize: typo.size.middle }}
          />
        </FooterContainer>
      )}
    </StyledScrollView>
  );
});
