import { StyleSheet, View, Text } from 'react-native';
import React from 'react';
import { AnimatedTouchable } from './animated-touchable';
import { withTheme } from '../containers/with-theme';
import { formatMsatToSat } from '../utils/amounts';
import { ICONS } from '../constants/icons';
import { typo, vars } from '../theme';
import { Icon } from './icon';

const styles = StyleSheet.create({
  optionsWrapper: {
    width: '90%',
    display: 'flex',
    paddingVertical: 15,
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  optionsFirstRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  option: {
    width: '46%',
    minHeight: 90,
    borderWidth: 1,
    display: 'flex',
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: '2%',
    flexDirection: 'column',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
  },
  customAmountOption: {
    width: '96%',
    minHeight: 70,
    borderWidth: 1,
    display: 'flex',
    marginBottom: 13,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
  },
  optionAmount: {
    fontSize: 26,
    fontFamily: typo.main.semiBold,
  },
  optionUnit: {
    paddingTop: 5,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  optionType: {
    paddingBottom: 5,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  customOptionText: {
    paddingLeft: 10,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
});

type Props = {
  theme: Record<string, any>;
  minAmount: string;
  maxAmount: string;
  setChosenAmount: (...args: Array<any>) => any;
  handleCustomAmount: (...args: Array<any>) => any;
};

const AmountPickerGroupComponent = ({ theme, minAmount, maxAmount, setChosenAmount, handleCustomAmount }: Props) => (
  <View style={styles.optionsWrapper}>
    <AnimatedTouchable
      onPress={handleCustomAmount}
      style={[
        styles.customAmountOption,
        {
          borderColor: theme.colors.amountPickerGroupButtonBorder,
          backgroundColor: theme.colors.amountPickerGroupButtonBackground,
        },
      ]}
    >
      <Icon size={24} name={ICONS.MORE_HORIZONTAL} color={theme.colors.amountPickerGroupIcon} />
      <Text
        style={[
          styles.customOptionText,
          {
            color: theme.colors.amountPickerGroupSecondaryText,
          },
        ]}
      >
        Custom Amount
      </Text>
    </AnimatedTouchable>
    <View style={styles.optionsFirstRow}>
      <AnimatedTouchable
        style={[
          styles.option,
          {
            borderColor: theme.colors.amountPickerGroupButtonBorder,
            backgroundColor: theme.colors.amountPickerGroupButtonBackground,
          },
        ]}
        onPress={() => setChosenAmount(minAmount)}
      >
        <Text
          style={[
            styles.optionType,
            {
              color: theme.colors.amountPickerGroupAuxText,
            },
          ]}
        >
          MIN
        </Text>
        <Text
          style={[
            styles.optionAmount,
            {
              color: theme.colors.amountPickerGroupMainText,
            },
          ]}
        >
          {formatMsatToSat(minAmount)}
        </Text>
        <Text
          style={[
            styles.optionUnit,
            {
              color: theme.colors.amountPickerGroupAuxText,
            },
          ]}
        >
          SATS
        </Text>
      </AnimatedTouchable>
      <AnimatedTouchable
        style={[
          styles.option,
          {
            borderColor: theme.colors.amountPickerGroupButtonActiveBorder,
            backgroundColor: theme.colors.amountPickerGroupButtonActiveBackground,
          },
        ]}
        onPress={() => setChosenAmount(maxAmount)}
      >
        <Text
          style={[
            styles.optionType,
            {
              color: theme.colors.amountPickerGroupAuxActiveText,
            },
          ]}
        >
          MAX
        </Text>
        <Text
          style={[
            styles.optionAmount,
            {
              color: theme.colors.amountPickerGroupMainActiveText,
            },
          ]}
        >
          {formatMsatToSat(maxAmount)}
        </Text>
        <Text
          style={[
            styles.optionUnit,
            {
              color: theme.colors.amountPickerGroupAuxActiveText,
            },
          ]}
        >
          SATS
        </Text>
      </AnimatedTouchable>
    </View>
  </View>
);

export const AmountPickerGroup: any = withTheme(AmountPickerGroupComponent);
