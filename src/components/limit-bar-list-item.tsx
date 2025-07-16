/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import BigNumber from 'bignumber.js';
import { View, StyleSheet, Text } from 'react-native';
import { formatMsatToSat, formatCommasOnly } from '../utils/amounts';
import { spacing, typo, vars } from '../theme';
import { withTheme } from '../containers/with-theme';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingTop: 2 * spacing.base,
    paddingLeft: 3 * spacing.base,
    paddingRight: 2 * spacing.base,
    paddingBottom: 3 * spacing.base,
    justifyContent: 'space-between',
    borderBottomWidth: vars.borderWidth,
  },
  detailsWrapper: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
  },
  subtitle: {
    fontSize: 14,
    paddingTop: 4,
    lineHeight: 20,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  description: {
    fontSize: 14,
    paddingTop: 8,
    lineHeight: 20,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    flexDirection: 'column',
    paddingTop: 1.5 * spacing.base,
  },
  bar: {
    height: 14,
    borderWidth: 1,
    overflow: 'hidden',
    borderRadius: vars.borderRadius,
  },
  innerFill: {
    height: 14,
  },
});

export type LimitBarListItemProps = {
  title: string;
  theme: Record<string, any>;
  isSats: boolean;
  suffix: string;
  minimum: number;
  maximum: string;
  current: string;
  subtitle: string;
};

const LimitBarListItemComponent = ({
  title,
  theme,
  isSats,
  suffix,
  maximum,
  current,
  subtitle,
}: LimitBarListItemProps) => {
  const leftOver = new BigNumber(maximum).minus(current).toNumber();
  const computed = isSats
    ? `${formatMsatToSat(leftOver as number)} of ${formatMsatToSat(maximum)} ${suffix || ''}`
    : `${formatCommasOnly(leftOver)} of ${formatCommasOnly(maximum)} ${suffix || ''}`;
  const progress = new BigNumber(leftOver).dividedBy(maximum).times(100);
  // Used to show a small minimum on the progress if not much has been done on the wallet yet (0s)
  const minProgressToShow = new BigNumber(progress).isLessThan(1) ? 2 : progress.toNumber();
  return (
    <View
      style={[
        styles.wrapper,
        {
          borderBottomColor: theme.colors.listItemBorder,
          backgroundColor: theme.colors.listItemBackground,
        },
      ]}
    >
      <View style={styles.detailsWrapper}>
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.listItemText,
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.subtitle,
            {
              color: theme.colors.listItemDescription,
            },
          ]}
        >
          {subtitle}
        </Text>
      </View>
      <View style={styles.barWrapper}>
        <View
          style={[
            styles.bar,
            {
              backgroundColor: theme.colors.limitBarBackground,
              borderColor: theme.colors.limitBarBorder,
            },
          ]}
        >
          <View
            style={[
              styles.innerFill,
              {
                width: `${minProgressToShow}%`,
                backgroundColor: theme.colors.limitBarBackgroundActive,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.description,
            {
              color: theme.colors.listItemDescription,
            },
          ]}
        >
          {computed}
        </Text>
      </View>
    </View>
  );
};

export const LimitBarListItem: any = withTheme(LimitBarListItemComponent);
