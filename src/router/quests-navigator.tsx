import React, { useRef, useCallback, useState, memo, useMemo } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { AllOffersScreen } from '../screens/ad-tech/zbd-offers/all-offers';
import { UserOffersScreen } from '../screens/ad-tech/zbd-offers/user-offers';
import { OfferTab } from '../components/earn/quests/zbd-offers/offer-tab';
import { QUEST_NAVIGATOR_ID } from '../constants/tests';

export const TabScrollContext = React.createContext<{
  onScroll?: (offsetY: number, isAtBottom?: boolean) => void;
  onScrollBeginDrag?: (offsetY: number, isAtBottom?: boolean) => void;
  onScrollEndDrag?: (offsetY: number, isAtBottom?: boolean) => void;
}>({});

export type QuestsTabParamList = {
  AllOffers: undefined;
  UserOffers: undefined;
};

const Tab = createMaterialTopTabNavigator<QuestsTabParamList>();

const MIN_SCROLL_OFFSET = 100;
const SCROLL_THRESHOLD = 10;
const ANIM_DURATION = 300;
const EXTRA_SLIDE = 35;
const DEFAULT_TAB_HEIGHT = 120;

export const QuestsNavigator = memo(() => {
  const [measuredHeight, setMeasuredHeight] = useState<number>(DEFAULT_TAB_HEIGHT);
  const hideOffset = useSharedValue(0);

  const prevOffsetY = useRef(0);
  const isDragging = useRef(false);
  const hasAnimatedDuringDrag = useRef(false);

  const animateHide = useCallback(() => {
    hideOffset.value = withTiming(measuredHeight + EXTRA_SLIDE, {
      duration: ANIM_DURATION,
      easing: Easing.linear,
    });
  }, [measuredHeight]);

  const animateShow = useCallback(() => {
    hideOffset.value = withTiming(0, {
      duration: ANIM_DURATION,
      easing: Easing.linear,
    });
  }, []);

  const onScrollDuringDragImmediate = useCallback(
    (offsetY: number, isAtBottom?: boolean) => {
      if (isDragging.current && !hasAnimatedDuringDrag.current) {
        const diff = offsetY - prevOffsetY.current;
        const isAtTop = offsetY < MIN_SCROLL_OFFSET;
        // if the user scrolls up to the top, show the tab bar
        if (isAtTop) {
          animateShow();
          hasAnimatedDuringDrag.current = true;
        }
        // if the user scrolls down to the bottom, hide the tab bar
        else if (isAtBottom) {
          animateHide();
          hasAnimatedDuringDrag.current = true;
        } else if (diff > SCROLL_THRESHOLD) {
          animateHide();
          hasAnimatedDuringDrag.current = true;
        } else if (diff < -SCROLL_THRESHOLD) {
          animateShow();
          hasAnimatedDuringDrag.current = true;
        }
      }
    },
    [animateHide, animateShow, isDragging, hasAnimatedDuringDrag]
  );

  const onScroll = useCallback(
    (offsetY: number, isAtBottom?: boolean) => {
      if (!isDragging.current) {
        const diff = offsetY - prevOffsetY.current;
        const isAtTop = offsetY < MIN_SCROLL_OFFSET;
        if (isAtTop) {
          animateShow();
        } else if (isAtBottom) {
          animateHide();
        } else if (offsetY < MIN_SCROLL_OFFSET) {
          animateShow();
        } else {
          if (diff > SCROLL_THRESHOLD) {
            animateHide();
          } else if (diff < -SCROLL_THRESHOLD) {
            animateShow();
          }
        }
      }
      prevOffsetY.current = offsetY;
    },
    [animateHide, animateShow, isDragging]
  );

  const onScrollBeginDrag = useCallback(
    (offsetY: number, isAtBottom?: boolean) => {
      isDragging.current = true;
      hasAnimatedDuringDrag.current = false;
      const isAtTop = offsetY < MIN_SCROLL_OFFSET;
      if (isAtTop) {
        animateShow();
        hasAnimatedDuringDrag.current = true;
      } else if (isAtBottom) {
        animateHide();
        hasAnimatedDuringDrag.current = true;
      } else if (offsetY < MIN_SCROLL_OFFSET) {
        animateShow();
        hasAnimatedDuringDrag.current = true;
      }
      prevOffsetY.current = offsetY;
    },
    [animateHide, animateShow, isDragging]
  );

  const onScrollEndDrag = useCallback(
    (offsetY: number, isAtBottom?: boolean) => {
      const diff = offsetY - prevOffsetY.current;
      const isAtTop = offsetY < MIN_SCROLL_OFFSET;
      if (!hasAnimatedDuringDrag.current) {
        if (isAtTop) {
          animateShow();
        } else if (isAtBottom) {
          animateHide();
        } else if (diff > SCROLL_THRESHOLD) {
          animateHide();
        } else if (diff < -SCROLL_THRESHOLD) {
          animateShow();
        }
      }
      isDragging.current = false;
      hasAnimatedDuringDrag.current = false;
      prevOffsetY.current = offsetY;
    },
    [animateHide, animateShow]
  );

  const combinedOnScroll = useCallback(
    (offsetY: number, isAtBottom?: boolean) => {
      onScrollDuringDragImmediate(offsetY, isAtBottom);
      onScroll(offsetY, isAtBottom);
    },
    [onScrollDuringDragImmediate, onScroll]
  );

  const handleTabBarLayout = useCallback(
    (e: LayoutChangeEvent) => {
      if (measuredHeight === DEFAULT_TAB_HEIGHT) {
        const height = e.nativeEvent.layout.height;
        setMeasuredHeight(height);
        hideOffset.value = 0;
      }
    },
    [measuredHeight]
  );

  const containerStyle = useAnimatedStyle(() => ({
    marginTop: -hideOffset.value,
  }));

  const value = useMemo(
    () => ({
      onScroll: combinedOnScroll,
      onScrollBeginDrag,
      onScrollEndDrag,
    }),
    [combinedOnScroll, onScrollBeginDrag, onScrollEndDrag]
  );

  const renderTabBar = useCallback(
    (props) => <OfferTab {...props} onLayout={handleTabBarLayout} style={[containerStyle]} />,
    [containerStyle, handleTabBarLayout]
  );

  return (
    <View style={{ flex: 1 }} testID={QUEST_NAVIGATOR_ID}>
      <TabScrollContext.Provider value={value}>
        <Tab.Navigator
          tabBar={renderTabBar}
          screenOptions={{
            swipeEnabled: false,
          }}
        >
          <Tab.Screen name="AllOffers" component={AllOffersScreen} options={{ title: 'Find a quest' }} />
          <Tab.Screen name="UserOffers" component={UserOffersScreen} options={{ title: 'Quest history' }} />
        </Tab.Navigator>
      </TabScrollContext.Provider>
    </View>
  );
});
