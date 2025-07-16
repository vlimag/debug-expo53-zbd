import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { withTheme } from '../containers/with-theme';
import { ICONS } from '../constants/icons';
import { Icon } from './icon';
import { typo, spacing } from '../theme';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 15,
    marginTop: spacing.base,
    paddingTop: spacing.base,
    justifyContent: 'space-between',
  },
  innerWrapper: {
    borderWidth: 1,
    borderRadius: 7,
    alignItems: 'center',
    flexDirection: 'row',
  },
  contentWrapper: {
    width: '80%',
    borderRadius: 7,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  iconWrapper: {
    width: '20%',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    paddingBottom: 15,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
  },
  titleWrapper: {},
  message: {
    color: '#fff',
    paddingRight: 5,
    letterSpacing: 1,
    fontSize: typo.size.tiny,
    fontFamily: typo.main.regular,
  },
  messageWrapper: {},
});

export type TransactionReportItemProps = {
  type: string;
  title: string;
  theme: Record<string, any>;
  message: string;
};

const TransactionReportItemComponent = ({ type, title, theme, message }: TransactionReportItemProps) => (
  <View style={styles.wrapper}>
    <View
      style={[
        styles.innerWrapper,
        {
          backgroundColor:
            type === 'error'
              ? theme.colors.transactionReportItemErrorBackground
              : theme.colors.transactionReportItemSuccessBackground,
          borderColor:
            type === 'error'
              ? theme.colors.transactionReportItemErrorBorder
              : theme.colors.transactionReportItemSuccessBorder,
        },
      ]}
    >
      <View style={styles.contentWrapper}>
        <View style={styles.titleWrapper}>
          <Text
            style={[
              styles.title,
              {
                color:
                  type === 'error'
                    ? theme.colors.transactionReportItemErrorTitle
                    : theme.colors.transactionReportItemSuccessTitle,
              },
            ]}
          >
            {title}
          </Text>
        </View>
        <View style={styles.messageWrapper}>
          <Text
            style={[
              styles.message,
              {
                color:
                  type === 'error'
                    ? theme.colors.transactionReportItemErrorDescription
                    : theme.colors.transactionReportItemSuccessDescription,
              },
            ]}
          >
            {message}
          </Text>
        </View>
      </View>
      <View style={styles.iconWrapper}>
        <Icon
          size={22}
          name={type === 'error' ? ICONS.X_CIRCLE : ICONS.CHECK_CIRCLE}
          color={
            type === 'error'
              ? theme.colors.transactionReportItemErrorDescription
              : theme.colors.transactionReportItemSuccessDescription
          }
        />
      </View>
    </View>
  </View>
);

export const TransactionReportItem: any = withTheme(TransactionReportItemComponent);
