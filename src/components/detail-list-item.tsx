import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { withTheme } from '../containers/with-theme';
import { spacing, vars, typo } from '../theme';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 3 * spacing.base,
    paddingVertical: 2.5 * spacing.base,
    borderBottomWidth: vars.borderWidth,
  },
  label: {
    flex: 1,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.looser,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontFamily: typo.main.medium,
    letterSpacing: typo.letterSpacing.loose,
  },
  loadingWrapper: {
    flex: 1,
    alignItems: 'flex-end',
  },
});

export type DetailListItemProps = {
  label: string;
  theme: Record<string, any>;
  value: string;
  onPress?: (...args: Array<any>) => any;
  isLoading?: boolean;
  isSmallValue?: boolean;
  isSmallLabel?: boolean;
  highlightValue: boolean;
  onRenderValue?: (...args: Array<any>) => any;
};

const DetailListItemComponent = ({
  label,
  value,
  theme,
  onPress,
  onRenderValue,
  isLoading = false,
  isSmallLabel = false,
  isSmallValue = false,
  highlightValue = true,
}: DetailListItemProps) => {
  const textColorLeft = highlightValue ? theme.colors.listItemDescription : theme.colors.listItemText;
  const textColorRight = !highlightValue ? theme.colors.listItemDescription : theme.colors.listItemText;
  const content = (
    <>
      <Text
        style={[
          styles.label,
          {
            color: textColorLeft,
            fontSize: isSmallLabel ? typo.size.tiny : typo.size.middle,
          },
        ]}
      >
        {label}
      </Text>
      {onRenderValue ? (
        <>
          {isLoading ? (
            <View style={styles.loadingWrapper}>
              <ActivityIndicator color={theme.colors.paymentDetailsLoader} />
            </View>
          ) : (
            <>{onRenderValue()}</>
          )}
        </>
      ) : (
        <>
          {isLoading ? (
            <View style={styles.loadingWrapper}>
              <ActivityIndicator color={theme.colors.paymentDetailsLoader} />
            </View>
          ) : (
            <Text
              style={[
                styles.value,
                {
                  color: textColorRight,
                  fontSize: isSmallValue ? typo.size.tiny : typo.size.middle,
                  lineHeight: isSmallValue ? 1.5 * typo.size.tiny : 1.4 * typo.size.middle,
                },
              ]}
            >
              {value}
            </Text>
          )}
        </>
      )}
    </>
  );
  const activeOpacity = onPress ? 0.7 : 1;
  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      style={[
        styles.wrapper,
        {
          borderBottomColor: theme.colors.listItemBorder,
          backgroundColor: theme.colors.listItemBackground,
        },
      ]}
      onPress={onPress}
    >
      {content}
    </TouchableOpacity>
  );
};

export const DetailListItem: any = withTheme(DetailListItemComponent);
