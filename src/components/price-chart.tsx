import { DashPathEffect, Group, Line } from '@shopify/react-native-skia';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { LineGraph, SelectionDotProps } from 'react-native-graph';
import Animated, {
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';

// Utils
import { getCurrencyFromUSD } from '../utils/amounts';
import { getDateFormatter, getTextForRange } from '../utils/btc-chart';

// Components
import { AnimatedTouchable } from './animated-touchable';
import { BoldLabel, PrimaryLabel, RowContainer } from './atoms/styled-atoms/styled';

// Selectors
import { selectFiatBTCUSD } from '../selectors/fiat';
import { selectPreferredCurrencyISOCode } from '../selectors/wallet';

// Constants
import { DARK_THEME } from '../constants/themes';
import { colors, spacing, typo } from '../theme';

// Hooks
import { useLaunchDataAuth } from '../hooks/query/useLaunchDataAuth';
import { useAppDispatch } from '../hooks/redux';

// Actions
import { fetchBTCUSD } from '../actions/fiat-price';

// Types
import { ChartRanges } from '../types/btc-chart';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const Triangle = ({ color }: { color: string }) => (
  <Svg width="10" height="8" viewBox="0 0 10 8" fill="none">
    <AnimatedPath fill={color} id="Polygon 1" d="M5 0L9.33013 7.5H0.669873L5 0Z" />
  </Svg>
);

const SelectionDot = ({ isActive, color, circleX }: SelectionDotProps) => {
  const barOpacity = useSharedValue(0);

  const setIsActive = useCallback(
    (active: boolean) => {
      barOpacity.value = withTiming(active ? 0.4 : 0, {
        duration: 0,
      });
    },
    [barOpacity]
  );

  useAnimatedReaction(
    () => isActive.value,
    (active) => {
      runOnJS(setIsActive)(active);
    },
    [isActive, setIsActive]
  );

  const transform = useDerivedValue(() => {
    return [{ translateX: circleX.value }];
  }, [circleX.value]);

  return (
    <Group transform={transform} opacity={barOpacity}>
      <Line p1={{ x: 0, y: 0 }} p2={{ x: 0, y: 100 }} color={color} strokeJoin="round" strokeWidth={2} style="stroke">
        <DashPathEffect intervals={[6, 8]} phase={0} />
      </Line>
    </Group>
  );
};

const ChartWrapper = styled.View<{ $marginBottom: number }>`
  margin: 0px ${spacing.base * 3}px ${({ $marginBottom }) => $marginBottom}px;
`;

const Tooltip = styled.View<{ $visible: boolean; $left: number }>`
  position: relative;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  top: -8px;
  left: ${({ $left }) => $left}px;
`;

const TooltipText = styled(PrimaryLabel)`
  font-size: ${typo.size.mini}px;
  align-self: flex-start;
`;

const TopChart = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
  gap: 10px;
  margin-top: ${spacing.base * 2}px;
  padding: 0px ${spacing.base * 2}px;
`;

const PriceTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const ChangeWrapper = styled.View<{ $marginLeft: number }>`
  display: flex;
  align-items: center;
  flex-direction: row;
  margin-left: ${({ $marginLeft }) => $marginLeft}px;
  gap: 2px;
`;

const ChangeText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.regular};
  font-size: 11px;
`;

// Direct style object to avoid wrapper issues with GestureDetector
const getLineGraphStyle = (thumbnail: boolean, width: number) => ({
  width: width,
  height: thumbnail ? 40 : 90,
  overflow: 'visible' as const,
});

const ChangeComp = ({
  percentChangeStyle,
  percentChange,
  selectedIndex,
  selectedRange,
  thumbnail,
}: {
  percentChangeStyle: any;
  percentChange: number;
  selectedIndex: number | null;
  selectedRange: ChartRanges;
  thumbnail?: boolean;
}) => {
  const theme = useTheme();
  return (
    <ChangeWrapper $marginLeft={thumbnail ? 10 : 0}>
      <Animated.View style={percentChangeStyle}>
        <Triangle
          color={percentChange > 0 ? (theme.type === DARK_THEME ? colors.lime : colors.magicBlue) : colors.red}
        />
      </Animated.View>
      <ChangeText>
        {parseFloat(percentChange.toFixed(2))}% {selectedIndex ? null : getTextForRange({ range: selectedRange })}
      </ChangeText>
    </ChangeWrapper>
  );
};

export const Chart = ({
  selectedRange,
  loading,
  thumbnail,
  forcedWidth,
}: {
  selectedRange: ChartRanges;
  loading: boolean;
  thumbnail?: boolean;
  forcedWidth?: number;
}) => {
  const [width, setWidth] = useState(0);
  const rotation = useSharedValue(0);
  const btcPrice = useSelector(selectFiatBTCUSD);
  const [dateWidth, setDateWidth] = useState<{
    width: number;
    range: ChartRanges;
  }>({ range: ChartRanges.OneDay, width: 0 });
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { btcChartData } = useLaunchDataAuth();
  const preferredCurrencyIsoCode = useSelector(selectPreferredCurrencyISOCode);
  const theme = useTheme();

  const dispatch = useAppDispatch();

  useEffect(() => {
    !btcPrice && dispatch(fetchBTCUSD());
  }, [btcPrice]);

  const {
    graphData: data,
    minPrice,
    maxPrice,
    dateIndexed,
  } = useMemo(() => {
    if (!btcChartData?.data?.[selectedRange]) return { graphData: [], min: 0, max: 0, dateIndexed: {} };

    const graphData = btcChartData.data[selectedRange];

    const dataCopy = [...graphData];

    // Push the latest BTC price onto the copied data array
    dataCopy.push({ price: btcPrice, snapped_at: new Date().toISOString() });

    const minPrice = Math.min(...(graphData.map((d) => d.price) as number[]));
    const maxPrice = Math.max(...(graphData.map((d) => d.price) as number[]));

    // Set the time interval (e.g., one day) to keep the chart stable
    // Used lib messes the chart if date spreads are not consistent
    const timeInterval = 86400000; // One day in milliseconds

    return {
      // set value to random between 1 and 1000
      graphData: dataCopy.map(({ price, snapped_at }, index) => ({
        value: price,
        date: new Date(new Date().getTime() + timeInterval * index),
        snappedAt: snapped_at,
      })),
      dateIndexed,
      minPrice,
      maxPrice,
    };
  }, [selectedRange, btcPrice, btcChartData]);

  const pointSelected = data[selectedIndex] ? data[selectedIndex] : null;
  const tooltipVisible = !!pointSelected;

  const tooltipOffset = tooltipVisible ? (selectedIndex * width) / data.length : 0;

  const tooltipOffsetAccountingForText = tooltipVisible
    ? tooltipOffset - dateWidth.width * ((selectedIndex * 100) / data.length / 100)
    : 0;

  // calculate percent change based on initial price and final price of data set
  const percentChange = useMemo(() => {
    if (!data.length) return 0;
    const priceDeltaOverPeriod = (tooltipVisible ? data[selectedIndex]?.value : btcPrice) - data[0]?.value;
    const change = priceDeltaOverPeriod / data[0].value;
    return change * 100;
  }, [data, selectedIndex, tooltipVisible, btcPrice]);

  // trigger animation for price change arrow
  useEffect(() => {
    if (percentChange < 0) rotation.value = withTiming(180);
    else rotation.value = withTiming(0);
  }, [percentChange, theme.type]);

  // animated style for percent change arrow
  const percentChangeStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const handleFormattedPrice = useCallback(() => {
    if (!data.length) return 0;
    const amount = selectedIndex
      ? tooltipVisible
        ? data[selectedIndex].value
        : data[data.length - 1].value
      : btcPrice;
    return getCurrencyFromUSD({ amount, code: preferredCurrencyIsoCode });
  }, [tooltipVisible, data, selectedIndex, btcPrice, preferredCurrencyIsoCode]);

  const BTCPriceWrapper = useMemo(() => (thumbnail ? RowContainer : View), [thumbnail]);

  return (
    <View>
      <TopChart>
        <View>
          <BTCPriceWrapper>
            <PriceTitle>BTC Price</PriceTitle>
            {thumbnail ? (
              <ChangeComp
                percentChangeStyle={percentChangeStyle}
                percentChange={percentChange}
                selectedIndex={selectedIndex}
                selectedRange={selectedRange}
                thumbnail={thumbnail}
              />
            ) : null}
          </BTCPriceWrapper>
          <BoldLabel $fontSize={thumbnail ? typo.size.medium3 : typo.size.large}>{handleFormattedPrice()}</BoldLabel>
        </View>
        {thumbnail ? null : (
          <ChangeComp
            percentChangeStyle={percentChangeStyle}
            percentChange={percentChange}
            selectedIndex={selectedIndex}
            selectedRange={selectedRange}
            thumbnail={thumbnail}
          />
        )}
      </TopChart>
      <ChartWrapper
        $marginBottom={thumbnail ? -spacing.base * 2 : 0}
        onLayout={(event) => {
          const { width: layoutWidth } = event.nativeEvent.layout;
          setWidth(forcedWidth || layoutWidth);
        }}
      >
        {thumbnail ? null : (
          <Tooltip $visible={tooltipVisible} $left={tooltipOffsetAccountingForText}>
            <TooltipText
              onLayout={(event) => {
                const { width: layoutWidth } = event.nativeEvent.layout;
                /**
                 * this check is to ensure we don't set state every time the text content changes.
                 * we measure once when the range type changes (which affects the text formatting) and use
                 * that number.
                 */
                if (selectedRange !== dateWidth.range) setDateWidth({ width: layoutWidth, range: selectedRange });
              }}
            >
              {getDateFormatter({ range: selectedRange ?? ChartRanges.OneDay })(
                pointSelected?.snappedAt ?? data?.[0]?.snappedAt
              )}
            </TooltipText>
          </Tooltip>
        )}

        {thumbnail ? (
          <View style={{ height: 40, backgroundColor: theme?.colors.walletCards, justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ height: 2, width: '80%', backgroundColor: theme.type === DARK_THEME ? colors.lime : colors.magicBlue }} />
          </View>
        ) : (
          <LineGraph
            key={theme.type}
            loading={loading || !btcPrice}
            backgroundColor={theme?.colors.walletCards}
            enablePanGesture={true}
            style={getLineGraphStyle(thumbnail, forcedWidth || width)}
            animated
            points={data}
            color={theme.type === DARK_THEME ? colors.lime : colors.magicBlue}
            range={{
              y: { min: minPrice, max: maxPrice },
            }}
            panGestureDelay={0}
            SelectionDot={SelectionDot}
            onPointSelected={(index) => {
              setSelectedIndex(index);
            }}
            onGestureEnd={() => {
              setSelectedIndex(null);
            }}
          />
        )}
      </ChartWrapper>
    </View>
  );
};

const ButtonsWrapper = styled.View`
  display: flex;
  align-items: center;
  margin: 30px 0px;
`;

const ButtonsInnedWrapper = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  width: 70%;
`;

const ButtonWrapper = styled(AnimatedTouchable)`
  position: relative;
`;

const ButtonBackground = styled.View<{ $isLarge: boolean }>`
  width: ${({ $isLarge }) => ($isLarge ? 32 : 29)}px;
  height: ${({ $isLarge }) => ($isLarge ? 32 : 29)}px;
  left: ${({ $isLarge }) => ($isLarge ? -1 : 0)}px;
  top: ${({ $isLarge }) => ($isLarge ? -8.5 : -7.5)}px;
  background-color: ${({ theme }) => (theme.type === DARK_THEME ? colors.lime : colors.lightGray11)};
  position: absolute;
  z-index: -1;
  border-radius: 50px;
  overflow: 'hidden';
`;

const TextWrapper = styled.View`
  width: 30px;
  align-items: center;
  justify-content: center;
`;

const ButtonText = styled.Text<{ $selected: boolean }>`
  font-family: ${typo.main.whyteBold};
  font-size: 11px;
  color: ${({ theme, $selected }) =>
    $selected && theme.type === DARK_THEME ? colors.black : theme.colors.textPrimary};
`;

// harcoded loading logic
const initialLoaded = ChartRanges.OneDay;
const loaded = [initialLoaded];
// renders chart + range selector
export const PriceChart = memo(() => {
  const [selectedRange, setSelectedRange] = useState<ChartRanges>(initialLoaded);
  const [loading, setLoading] = useState(false);
  // this is for the fake loading purpose
  const [actualSelectedRange, setActualSelectedRange] = useState<ChartRanges>(initialLoaded);
  const { btcChartData } = useLaunchDataAuth();
  const dispatch = useAppDispatch();
  const btcPrice = useSelector(selectFiatBTCUSD);

  const selectedAll = actualSelectedRange === ChartRanges.ALL;

  useEffect(() => {
    !btcPrice && dispatch(fetchBTCUSD());
  }, [btcPrice]);

  useEffect(() => {
    if (loaded.includes(selectedRange)) {
      setLoading(false);
      setActualSelectedRange(selectedRange);
      return;
    }
    const timeout = setTimeout(() => {
      setActualSelectedRange(selectedRange);
      setLoading(false);
      if (!loaded.includes(selectedRange)) loaded.push(selectedRange);
    }, 1500);

    return () => clearTimeout(timeout);
  }, [selectedRange]);

  return (
    btcPrice &&
    btcChartData?.data && (
      <>
        <Chart selectedRange={actualSelectedRange} loading={loading} />
        <ButtonsWrapper>
          <ButtonsInnedWrapper>
            {Object.keys(btcChartData?.data || {}).map((key: ChartRanges) => (
              <ButtonWrapper
                key={key}
                onPress={() => {
                  if (selectedRange !== key) {
                    setLoading(true);
                    setSelectedRange(key);
                  }
                }}
              >
                {selectedRange === key && <ButtonBackground $isLarge={!!selectedAll} />}
                <TextWrapper>
                  <ButtonText $selected={selectedRange === key}>{key}</ButtonText>
                </TextWrapper>
              </ButtonWrapper>
            ))}
          </ButtonsInnedWrapper>
        </ButtonsWrapper>
      </>
    )
  );
});
