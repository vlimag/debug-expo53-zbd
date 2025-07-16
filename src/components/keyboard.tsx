import BigNumber from 'bignumber.js';
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { spacing, typo, vars } from '../theme';
// Cmponents
import { NumberKeyboardButton } from './number-keyboard-button';

// Constants
import { ICONS } from '../constants/icons';
import { FIAT_UNIT } from '../constants/units';
import { DOT, PAY_REQUEST_KEYBOARD_TYPE, WITHDRAW_REQUEST_KEYBOARD_TYPE, X, ZERO } from '../constants/keyboard';

// Utils
import { vibrate } from '../utils/vibrate';
import { isIphoneX } from '../utils/iphone-x';
import { formatMsatToSat } from '../utils/amounts';
import { numberWithCommas } from '../utils/number';

// Hooks
import { useScreen } from '../hooks/useScreen';

const createStyles = (screenWidth: number) =>
  StyleSheet.create({
    keyboardWrapper: {
      flexWrap: 'wrap',
      flexDirection: 'row',
      borderBottomWidth: 0.5,
    },
    itemWrapper: {
      borderWidth: 0.5,
      width: '33.3%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    amountWrapper: {
      width: screenWidth,
      flex: 1,
      minHeight: 120,
      flexWrap: 'nowrap',
      alignItems: 'center',
      position: 'relative',
      justifyContent: 'center',
      borderBottomWidth: vars.borderWidth,
      paddingHorizontal: 2 * spacing.base,
      paddingVertical: 4 * spacing.base,
    },
    amountText: {
      lineHeight: 92,
      letterSpacing: -3,
      fontFamily: typo.main.bold,
    },
    unitText: {
      marginTop: -3,
      fontSize: typo.size.small,
      fontFamily: typo.main.semiBold,
      letterSpacing: typo.letterSpacing.loose,
    },
    minMaxWrapper: {
      left: 20,
      right: 20,
      bottom: 10,
      display: 'flex',
      position: 'absolute',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    minWrapper: {
      display: 'flex',
      alignItems: 'center',
      flexDirection: 'column',
      justifyContent: 'center',
    },
    maxWrapper: {
      display: 'flex',
      alignItems: 'center',
      flexDirection: 'column',
      justifyContent: 'center',
    },
    minMaxLabel: {
      fontSize: typo.size.tiny,
      fontFamily: typo.main.semiBold,
      letterSpacing: typo.letterSpacing.loose,
    },
    minMaxValue: {
      marginTop: 3,
      fontSize: typo.size.medium,
      fontFamily: typo.main.semiBold,
      letterSpacing: typo.letterSpacing.loose,
    },
  });

type Props = {
  unit: string;
  theme: Record<string, any>;
  kind: string;
  label?: string;
  amount: string;
  payload: Record<string, any>;
  shouldShake: boolean;
  customScale: number;
  marginBottom: number;
  setShouldShake: (...args: Array<any>) => any;
  CustomTouchable: any;
  customStyle: Record<string, any>;
  resetKeyboardData: (...args: Array<any>) => any;
  customBorderColor: string;
  setKeyboardAmount: (...args: Array<any>) => any;
  toggleKeyboardUnit: (...args: Array<any>) => any;
  deleteKeyboardAmount: (...args: Array<any>) => any;
};

export const Keyboard: (...args: Array<any>) => any = ({
  kind,
  unit,
  label,
  theme,
  amount,
  payload,
  shouldShake,
  customScale,
  marginBottom,
  setShouldShake,
  CustomTouchable,
  customStyle = {},
  resetKeyboardData,
  customBorderColor,
  setKeyboardAmount,
  toggleKeyboardUnit,
  deleteKeyboardAmount,
}: Props) => {
  const { screenWidth } = useScreen();
  const styles = createStyles(screenWidth);
  const animatedAmountRef = useRef();
  const AnimatableText = Animatable.createAnimatableComponent(Text);
  const Touchable = CustomTouchable || TouchableOpacity;

  useEffect(() => {
    if (shouldShake) {
      shakeAmount();
      setTimeout(() => setShouldShake?.(false), 1000);
    }
  }, [shouldShake, setShouldShake]);

  const getFontSize = () => {
    const sizes = {
      0: 82,
      1: 82,
      2: 78,
      3: 76,
      4: 74,
      5: 72,
      6: 72,
      7: 70,
      8: 66,
    };
    return {
      fontSize: sizes[amount.length],
    };
  };

  const displayAmount: (...args: Array<any>) => any = () => {
    const formattedNumber = numberWithCommas(amount);
    return unit === FIAT_UNIT ? formattedNumber : formattedNumber;
  };

  const renderMinimumAndMaximumAmounts: (...args: Array<any>) => any = () => {
    if ((kind === WITHDRAW_REQUEST_KEYBOARD_TYPE || kind === PAY_REQUEST_KEYBOARD_TYPE) && payload) {
      let minAmount;
      let maxAmount;

      switch (kind) {
        case WITHDRAW_REQUEST_KEYBOARD_TYPE:
          minAmount = payload.data.minWithdrawable;
          maxAmount = payload.data.maxWithdrawable;
          break;

        case PAY_REQUEST_KEYBOARD_TYPE:
          minAmount = payload.data.minSendable;
          maxAmount = payload.data.maxSendable;
          break;

        default:
          break;
      }

      const bnMinAmount = new BigNumber(minAmount);
      const bnMaxAmount = new BigNumber(maxAmount);
      const bnMinAmountStr = bnMinAmount.toString();
      const bnMaxAmountStr = bnMaxAmount.toString();
      return (
        <View style={styles.minMaxWrapper}>
          <View style={styles.minWrapper}>
            <Text
              style={[
                styles.minMaxLabel,
                {
                  color: theme.colors.requestHeaderExtraText,
                },
              ]}
            >
              MIN
            </Text>
            <Text
              style={[
                styles.minMaxValue,
                {
                  color: theme.colors.requestHeaderExtraText,
                },
              ]}
            >
              {formatMsatToSat(bnMinAmountStr)}
            </Text>
          </View>
          <View style={styles.maxWrapper}>
            <Text
              style={[
                styles.minMaxLabel,
                {
                  color: theme.colors.requestHeaderExtraText,
                },
              ]}
            >
              MAX
            </Text>
            <Text
              style={[
                styles.minMaxValue,
                {
                  color: theme.colors.requestHeaderExtraText,
                },
              ]}
            >
              {formatMsatToSat(bnMaxAmountStr)}
            </Text>
          </View>
        </View>
      );
    }

    return null;
  };

  const isPressable = kind !== PAY_REQUEST_KEYBOARD_TYPE && kind !== WITHDRAW_REQUEST_KEYBOARD_TYPE;
  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const usdActions = [
    {
      value: DOT,
      action: () => addData(DOT),
    },
    {
      value: ZERO,
      action: () => addData(ZERO),
    },
    {
      icon: ICONS.ARROW_LEFT,
      action: () => deleteData(),
    },
  ];
  const satsActions = [
    {
      icon: X,
      action: () => resetKeyboardData?.(),
    },
    {
      value: ZERO,
      action: () => addData(ZERO),
    },
    {
      icon: ICONS.ARROW_LEFT,
      action: () => deleteData(),
    },
  ];
  let keyboard = [];
  const additionalActions = unit === FIAT_UNIT ? usdActions : satsActions;
  numbers.forEach((n: string) => {
    keyboard.push({
      value: n,
      action: () => addData(n),
    });
  });
  keyboard = [...keyboard, ...additionalActions];

  const getTestID = (num: string) => {
    switch (num) {
      case '1':
        return 'SNAP_newRequestNumber1';

      case '5':
        return 'SNAP_newRequestNumber5';

      case '0':
        return 'SNAP_newRequestNumber0';

      default:
    }
  };

  const shakeAmount: (...args: Array<any>) => any = () => {
    // @ts-ignore
    animatedAmountRef.current && animatedAmountRef.current.shake(200);
    vibrate(150);
  };

  const addData: (...args: Array<any>) => any = (n: string) => {
    const response = setKeyboardAmount(n);

    if (response && response.shake) {
      shakeAmount();
    }
  };

  const deleteData: (...args: Array<any>) => any = () => {
    deleteKeyboardAmount();
  };

  const handleClickAmount: (...args: Array<any>) => any = () => {
    toggleKeyboardUnit();
  };

  const KeyboardAmount = () => (
    <TouchableOpacity
      activeOpacity={1}
      style={[
        styles.amountWrapper,
        {
          borderBottomColor: customBorderColor || theme.colors.requestHeaderBorder,
          backgroundColor: theme.colors.requestHeaderBackground,
        },
        customStyle,
      ]}
    >
      {/* @ts-ignore */}
      <AnimatableText
        ref={animatedAmountRef}
        style={[
          styles.amountText,
          getFontSize(),
          {
            color: theme.colors.requestHeaderAmount,
          },
        ]}
      >
        {displayAmount()}
      </AnimatableText>
      <Touchable
        activeOpacity={isPressable ? 0.7 : 1}
        onPress={handleClickAmount}
        hitSlop={{
          top: 20,
          left: 50,
          bottom: 20,
          right: 50,
        }}
      >
        <Text
          style={[
            styles.unitText,
            {
              color: theme.colors.requestHeaderUnit,
            },
          ]}
        >
          {label ? label : unit}
        </Text>
      </Touchable>
      {renderMinimumAndMaximumAmounts()}
    </TouchableOpacity>
  );

  return (
    <>
      <KeyboardAmount />
      <View
        testID="keyboard"
        style={[
          styles.keyboardWrapper,
          {
            borderBottomColor: customBorderColor || theme.colors.requestKeyboardBorderBottom,
            marginBottom: isIphoneX() ? 35 + (marginBottom || 90) : marginBottom || 90,
          },
          customStyle,
        ]}
      >
        {keyboard.map((item: Record<string, any>) => (
          <View
            key={item.value || item.icon}
            testID={getTestID(item.value)}
            style={[
              styles.itemWrapper,
              {
                borderColor: customBorderColor || theme.colors.requestKeyboardBorder,
              },
            ]}
          >
            <NumberKeyboardButton
              {...item}
              customScale={customScale}
              CustomTouchable={CustomTouchable}
              customStyle={{
                backgroundColor: theme.colors.bottomSheetBackgroundColor,
              }}
            />
          </View>
        ))}
      </View>
    </>
  );
};
