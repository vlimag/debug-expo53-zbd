import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { AnimatedTouchable } from './animated-touchable';
import { withTheme } from '../containers/with-theme';
import { typo, vars } from '../theme';

type Props = {
  theme: Record<string, any>;
  label: string;
  onPress: (...args: Array<any>) => any;
  isHighlighted: boolean;
  secondary?: boolean;
};
const styles = StyleSheet.create({
  wrapper: {
    minWidth: 80,
    paddingHorizontal: 12,
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  label: {
    textAlign: 'center',
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  miniButtonWrapper: {
    flexDirection: 'row',
  },
  miniButtonWrapperLeft: {
    flex: 1,
    paddingRight: 5,
  },
  miniButtonWrapperRight: {
    flex: 1,
    paddingLeft: 5,
  },
});

export const MiniButtonComponent: any = ({ label, theme, onPress, isHighlighted, secondary }: Props) => (
  <AnimatedTouchable
    onPress={onPress}
    style={[
      styles.wrapper,
      {
        paddingVertical: secondary ? 16 : 8,
        borderColor: isHighlighted
          ? theme.colors.miniButtonActiveBorder
          : secondary
          ? theme.colors.textPrimary
          : theme.colors.miniButtonBorder,
        backgroundColor: isHighlighted
          ? theme.colors.miniButtonActiveBackground
          : secondary
          ? 'transparent'
          : theme.colors.miniButtonBackground,
      },
    ]}
  >
    <Text
      style={[
        styles.label,
        {
          color: isHighlighted ? theme.colors.miniButtonActiveText : theme.colors.miniButtonText,
        },
      ]}
    >
      {label}
    </Text>
  </AnimatedTouchable>
);

export const MiniButton: any = withTheme(MiniButtonComponent);

export const MiniButtonSet: any = ({ children }: any) => (
  <View style={styles.miniButtonWrapper}>
    <View style={styles.miniButtonWrapperLeft}>{children[0]}</View>
    <View style={styles.miniButtonWrapperRight}>{children[1]}</View>
  </View>
);
