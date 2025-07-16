import React, { memo, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled, { css } from 'styled-components/native';
import Animated from 'react-native-reanimated';
import moment from 'moment';
import { StyleProp, View, ViewStyle } from 'react-native';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../icon';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { colors, spacing, typo, vars } from '../../theme';
import { TIME_ENDED_MESSAGE } from '../../constants/messages';
import { TIME_LEFT_CARD_ID } from '../../constants/tests';

// Utils
import { formatRemainingTime } from '../../utils/datetime';
import { addPlural } from '../../utils/string';

// Hooks
import { useLeaveAnimation } from '../../hooks/useLeaveAnimation';
import { useEnterAnimation } from '../../hooks/useEnterAnimation';

// Services
import { timeLeftCardManager } from '../../services/time-left-card-manager';

// Selectors
import { selectTimeLeftCardManagerIds } from '../../selectors/time-left-card-manager';

const TopWarning = styled(Animated.View)<{ $small: boolean }>`
  position: absolute;
  top: ${spacing.base}px;
  z-index: 2;
  right: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius * 4}px;
  padding: 3px 9px 0px 4px;
  background-color: ${colors.red3};
  opacity: 0;

  ${({ $small }) =>
    $small &&
    css`
      padding: 2px 5px;
    `}
`;

const InnerWrapper = styled(Animated.View)`
  flex-direction: row;
  align-items: center;
`;

const TopWarningLabel = styled.Text<{ $small: boolean; $textColor: string }>`
  color: ${({ $textColor }) => $textColor ?? 'white'};
  font-size: ${({ $small }) => ($small ? 9 : typo.size.tiny)}px;
  font-family: ${typo.main.whyteRegular};
  margin-left: ${spacing.base / 2}px;
`;

const BoldTime = styled(TopWarningLabel)`
  font-family: ${typo.main.whyteBold};
`;

const IconWrapper = styled(Animated.View)`
  position: relative;
`;

type Props = {
  endDate: Date;
  small?: boolean;
  style?: any;
  onFinish?: () => void;
  cardHeight?: number;
  icon?: ReactNode;
  prefixText?: string;
  suffixText?: string;
  timeBold?: boolean;
  textColor?: string;
  iconColor?: string;
  animateOut?: boolean;
  hidden?: boolean;
  permanent?: boolean;
  textWrapperStyle?: StyleProp<ViewStyle>;
};

/**
 * Renders the text provided by formatRemainingTime(), unless when its less than 60 seconds to go,
 * in which case it handles the text that should be rendered by itself. Reason for this is we don't
 * want to call formatRemainingTime() every second to get the updated text.
 */
export const TimeLeftCard = memo(
  ({
    endDate,
    small = false,
    style,
    onFinish,
    icon,
    prefixText,
    suffixText = ' left',
    timeBold,
    textColor,
    iconColor,
    animateOut = true,
    hidden = false,
    permanent = false,
    textWrapperStyle,
  }: Props) => {
    const pageYRef = useRef(-1);
    // random ID of the card
    const idRef = useRef(Date.now());

    const timeLeftCardManagerIds = useSelector(selectTimeLeftCardManagerIds);

    // the card manager tells the card whether the animation can start
    const [canStartAnimation, setCanStartAnimation] = useState(false);

    const timeUntilLessThanOneMin = useMemo(() => moment.utc(endDate).diff(moment().utc(), 'seconds') - 60, [endDate]);

    // check if time has already ended on component mount
    const timeEndedOnMountRef = useRef(moment.utc(endDate).isBefore(moment().utc()));

    // initialise state
    const getInitialTextToShow = () => {
      if (timeEndedOnMountRef.current) return TIME_ENDED_MESSAGE;
      // empty means we'll render seconds countdown
      if (timeUntilLessThanOneMin <= 0) return '';
      // render default countdown (days/hours/mins)
      return formatRemainingTime({
        targetDate: endDate,
        suffix: suffixText,
        prefix: prefixText,
        returnTimeOnly: timeBold ? true : false,
      });
    };

    // record width for when we make it a circle
    const [finalWidth, setFinalWidth] = useState(-1);

    const [finishedMountAnimation, setFinishedMountAnimation] = useState(false);

    // record initial width so we can go from circle to bar
    const [initialWidth, setInitialWidth] = useState(-1);

    // record initial component height
    const [initialHeight, setInitialHeight] = useState(-1);

    // record initial component top offset
    const [initialTop, setInitialTop] = useState(-1);

    // just to make the component re-render to show remaining seconds
    const [textToShow, setTextToShow] = useState(getInitialTextToShow);

    // flag for useEffect to start running and counting down seconds
    const [startCountdown, setStartCountdown] = useState(timeUntilLessThanOneMin <= 0);

    // keep track of seconds left
    const [secondsLeft, setSecondsLeft] = useState(
      startCountdown ? moment.utc(endDate).diff(moment().utc(), 'seconds') : 60
    );

    // once time ends we animate the component out of view
    const [timeEnded, setTimeEnded] = useState(false);

    // handles and returns styles related to animation on mount
    const { enterAnimatedOpacity, enterAnimatedTop } = useEnterAnimation({
      top: initialTop,
      onFinish: () => setFinishedMountAnimation(true),
      smallComponent: small,
      canStartAnimation,
    });

    // handles and returns styles related to animation when timer ends
    const {
      leaveAnimatedTextOpacity,
      leaveAnimatedWidth,
      leaveAnimatedTop,
      leaveAnimatedWrapperOpacity,
      leaveIconOffsetLeft,
    } = useLeaveAnimation({ timeEnded, onFinish, cardHeight: initialHeight, finalWidth, initialTop });

    useEffect(() => {
      const canStartAnimation = timeLeftCardManagerIds[idRef.current] && !hidden;
      canStartAnimation && setCanStartAnimation(true);
    }, [timeLeftCardManagerIds[idRef.current], hidden]);

    /**
     * interval to update mins/hours/days, runs every 10 seconds
     * stops once the seconds interval below is active
     */
    useEffect(() => {
      let interval: ReturnType<typeof setInterval>;
      if (timeUntilLessThanOneMin > 0) {
        interval = setInterval(() => {
          // clear interval so seconds interval takes over
          if (startCountdown) {
            clearInterval(interval);
          }
          setTextToShow(
            formatRemainingTime({
              targetDate: endDate,
              suffix: suffixText,
              prefix: prefixText,
              returnTimeOnly: timeBold ? true : false,
            })
          );
        }, 10000);
      }

      return () => clearInterval(interval);
    }, [timeUntilLessThanOneMin, startCountdown]);

    // sets a timer to know when it has to start counting down seconds
    useEffect(() => {
      // if component mounted with a date that has passed, don't run the timeout
      const timeout = timeEndedOnMountRef.current
        ? null
        : setTimeout(() => setStartCountdown(true), timeUntilLessThanOneMin * 1000);

      () => clearTimeout(timeout);
    }, [timeUntilLessThanOneMin]);

    // this runs in the last minute to count down seconds
    useEffect(() => {
      let interval = null;
      if (startCountdown) {
        interval = setInterval(
          () =>
            setSecondsLeft((oldSeconds) => {
              // dont show regular text, show seconds countdown
              setTextToShow('');
              const newSeconds = oldSeconds - 1;
              if (newSeconds <= 0) {
                clearInterval(interval);
                // only animate out of view if this flag is true
                if (animateOut) setTimeEnded(true);
                else onFinish?.();

                setTextToShow(TIME_ENDED_MESSAGE);
              }
              return newSeconds;
            }),
          // run every ~second
          1000
        );
      }

      return () => clearInterval(interval);
    }, [startCountdown]);

    const renderText = useCallback(() => {
      let textToShowOrSeconds = '';
      if (permanent) {
        textToShowOrSeconds = 'Permanent';
      } else {
        textToShowOrSeconds = !textToShow
          ? `${secondsLeft} ${addPlural('second', secondsLeft)}${suffixText}`
          : textToShow;
      }

      return timeBold ? (
        <TopWarningLabel $small={small} $textColor={textColor}>
          {!timeEnded && prefixText}
          <BoldTime $small={small} $textColor={textColor}>
            {textToShowOrSeconds}
          </BoldTime>
        </TopWarningLabel>
      ) : (
        <TopWarningLabel $small={small} $textColor={textColor}>
          {textToShowOrSeconds}
        </TopWarningLabel>
      );
    }, [textToShow, timeBold, suffixText, prefixText, timeEnded, secondsLeft, textColor, permanent]);

    return (
      <TopWarning
        testID={TIME_LEFT_CARD_ID}
        $hidden={hidden}
        $small={small}
        style={[
          style,
          !finishedMountAnimation && initialWidth !== -1 && enterAnimatedOpacity,
          !finishedMountAnimation && initialWidth !== -1 && enterAnimatedTop,
          timeEnded && leaveAnimatedWidth,
          timeEnded && leaveAnimatedTop,
          timeEnded && leaveAnimatedWrapperOpacity,
          // we must set width to null so the animation on end runs correctly
          { width: finishedMountAnimation && !timeEnded ? 'auto' : null },
        ]}
        onLayout={(event) => {
          const { y, width, height } = event.nativeEvent.layout;
          pageYRef.current === -1 &&
            event.target.measure((x, y, width, height, pageX, pageY) => {
              pageYRef.current = pageY;
              timeLeftCardManager.addId(idRef.current, pageY);
            });
          // record initial Y offset
          initialTop === -1 && setInitialTop(y);
          // record initial height
          initialHeight === -1 && setInitialHeight(height);
          // record initial width
          initialWidth === -1 && setInitialWidth(width);

          // record final width
          if (timeEnded) setFinalWidth(width);
        }}
      >
        <View style={[textWrapperStyle, { flexDirection: 'row', alignItems: 'center' }]}>
          <IconWrapper style={[leaveIconOffsetLeft]}>
            {icon ? (
              icon
            ) : (
              <Icon
                type={REMIX}
                name={ICONS.RMX_CLOCK_FILLED}
                size={small ? 9 : 14}
                color={iconColor ?? colors.white}
              />
            )}
          </IconWrapper>
          <InnerWrapper style={[leaveAnimatedTextOpacity]}>{renderText()}</InnerWrapper>
        </View>
      </TopWarning>
    );
  },
  (prevProps, nextProps) => prevProps.endDate === nextProps.endDate && prevProps.hidden === nextProps.hidden
);
