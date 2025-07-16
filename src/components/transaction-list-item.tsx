import React, { memo } from 'react';
import BigNumber from 'bignumber.js';
import TouchableRipple from 'react-native-material-ripple';
import { View, Text, Platform, StyleSheet, TextStyle } from 'react-native';
import { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { TransactionBadge } from './transaction-list-item-badge';

// Constants
import { PLATFORM_IOS } from '../constants/platform';
import {
  PROCESSING,
  BANXA_BUY,
  TRANSACTION_FLOWS,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  LINKED_ACCOUNT_PAYMENT,
  TRANSACTION_SOURCE_APPS,
} from '../constants/transactions';

// Utils
import { getCounterpartyDetailsFromStore } from '../utils/peer-payment';
import { pickAddressAndComment } from '../utils/lightning-address';
import { getListItemDetails } from '../utils/list-item';
import { colors, typo, vars, spacing } from '../theme';
import { formatMsatToSat } from '../utils/amounts';
import { formatFromNow } from '../utils/datetime';

// Selectors
import { selectPeerPayment } from '../selectors/peer-payment';

// Types
import { ThemeRootType } from '../types/theme/theme';

const styles = StyleSheet.create({
  optionWrapper: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: vars.borderWidth,
    paddingHorizontal: 3 * spacing.base,
  },
  leftSide: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: vars.transactionDetailHeight,
    flex: 1,
  },
  categoryWrapper: {
    paddingRight: 1.5 * spacing.base,
  },
  categoryCircle: {
    marginLeft: -5,
    borderRadius: 200,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: colors.lightGray,
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
    paddingTop: Platform.OS === PLATFORM_IOS ? 2 : 1,
    paddingRight: Platform.OS === PLATFORM_IOS ? 4 : 0,
    paddingLeft: Platform.OS === PLATFORM_IOS ? 0 : 1,
  },
  detailsWrapper: {
    flexShrink: 1,
    flexDirection: 'column',
  },
  title: {
    paddingLeft: 5,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  description: {
    paddingTop: 3,
    paddingLeft: 5,
    fontSize: typo.size.tiny,
    fontFamily: typo.main.medium,
    letterSpacing: typo.letterSpacing.loose,
  },
  rightSide: {
    alignItems: 'flex-end',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    paddingTop: 2.5 * spacing.base,
    paddingLeft: 2 * spacing.base,
    paddingBottom: 2.5 * spacing.base,
    minHeight: vars.transactionDetailHeight,
  },
  valueText: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
    paddingLeft: 2.5 * spacing.base,
  },
  satsText: {
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
  },
  bitstampIconWrapper: {
    marginLeft: -5,
    borderRadius: 200,
    position: 'relative',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
  },
  bitstampBLogo: {
    width: 18,
    height: 25,
  },
  bitstampLoaderWrapper: {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  userImageWrapper: {
    marginLeft: -5,
  },
  userImage: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
    backgroundColor: colors.lightGray,
    borderRadius: 200,
  },
  discordBadgeIconWrapper: {
    marginLeft: -5,
    position: 'relative',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
    borderRadius: 200,
  },
  discordBadgeImage: {
    width: 20,
    height: 29,
  },
  telegramBadgeIconWrapper: {
    marginLeft: -5,
    borderRadius: 200,
    position: 'relative',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
  },
  telegramBadgeImage: {
    width: 20,
    height: 18,
  },
  defaultZBadgeIconWrapper: {
    marginLeft: -5,
    borderRadius: 200,
    position: 'relative',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
  },
  linkedAccountBadgeWrapper: {
    width: 42,
    height: 42,
    marginLeft: -5,
    borderWidth: 1,
    borderRadius: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkedAccountImage: {
    width: 30,
    borderRadius: 200,
    resizeMode: 'contain',
    backgroundColor: 'transparent',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

export type TransactionListItemProps = {
  fee: string;
  flow: string;
  type: string;
  theme: ThemeRootType;
  charge: Record<string, any>;
  status: string;
  amount: string | number;
  testID?: string;
  onPress: (...args: Array<any>) => any;
  createdAt: string;
  sourceApp: string | null | undefined;
  description: string;
  peerPayment: Record<string, any>;
  staticChargeId?: boolean;
  peerPaymentComment: string | null | undefined;
  staticChargeComment: string | null | undefined;
  peerPaymentCounterpartyId: string | null | undefined;
};

export const TransactionListItem = memo((props: TransactionListItemProps) => {
  const {
    fee,
    flow,
    type,
    charge,
    status,
    amount,
    testID,
    onPress,
    createdAt,
    sourceApp,
    description,
    staticChargeId,
    peerPaymentComment,
    staticChargeComment,
    peerPaymentCounterpartyId,
  } = props;

  const theme = useTheme();
  const peerPayment = useSelector(selectPeerPayment);
  const { recentUsers, entityMap } = peerPayment;

  const handleBanxaDesc = () => {
    return status === PROCESSING ? 'Purchase is processing' : 'Purchase complete';
  };

  /* eslint-disable no-nested-ternary */
  let descText =
    type === LINKED_ACCOUNT_PAYMENT
      ? 'Sats have been transferred'
      : type === BANXA_BUY
      ? handleBanxaDesc()
      : description;

  /* eslint-enable no-nested-ternary */
  if (type === TRANSACTION_TYPES.PEER_PAYMENT) {
    descText = peerPaymentComment || 'ZBD Peer';
  }

  if (staticChargeId) {
    descText = staticChargeComment && staticChargeComment !== '' ? staticChargeComment : 'zbd.gg Payment';
  }

  // A payment to an external Lightning Address will
  // have that address in the description
  const addrCommentResult = pickAddressAndComment(props as any);

  if (addrCommentResult) {
    descText = addrCommentResult.comment || 'Lightning Address';
  }

  // List Item Color/Icon/Copy/Styles
  const listItemDetails = getListItemDetails(type, status, theme);

  // Concat LUD-18 senderName here if available
  if (charge?.staticChargeData?.senderName) {
    listItemDetails.title += ` from ${charge.staticChargeData.senderName}`;
  }

  // Add in Fee to total displayed if it's a paying tx
  const isPayment = TRANSACTION_TYPES.PAYMENT === type;
  const bnFee = new BigNumber(fee);
  const bnAmount = new BigNumber(amount);
  const bnTotal = new BigNumber(bnAmount.plus(bnFee)).toString();
  // Get Total Amount
  const total = isPayment && !!fee ? bnTotal : amount;
  // Display formatting
  let showSign = flow === TRANSACTION_FLOWS.DEBIT ? '-' : '+';
  let formatAmount = `${formatMsatToSat(total)}`;

  if (amount === 0 || amount === '0') {
    showSign = '';
    formatAmount = '---';
  }

  // Date Time formatting
  const dateTime = formatFromNow(createdAt);
  const map = {
    minutes: 'min',
    minute: 'min',
    seconds: 'sec',
    hours: 'hours',
  };
  const formatDateTime = dateTime.replace(/minutes|minute|seconds|hours/gi, (matched) => {
    return map[matched];
  });
  const amountTextStyles: TextStyle[] = [
    styles.valueText,
    {
      color: theme.colors.listItemText,
    },
    (status === TRANSACTION_STATUS.ERROR || status === TRANSACTION_STATUS.FAILED) && {
      textDecorationLine: 'line-through',
      opacity: 0.25,
    },
  ];
  // Companion apps/extensions transactions
  const isDiscordBotTx = sourceApp === TRANSACTION_SOURCE_APPS.DISCORD;
  const isTelegramBotTx = sourceApp === TRANSACTION_SOURCE_APPS.TELEGRAM;
  const isTwitchExtensionTx = sourceApp === TRANSACTION_SOURCE_APPS.TWITCH;
  const isTxFromBots = isDiscordBotTx || isTelegramBotTx || isTwitchExtensionTx;
  const counterparty = getCounterpartyDetailsFromStore({
    description,
    peerPaymentCounterpartyId,
    recentUsers,
    entityMap,
  });
  const getPeerPaymentTitle: () => any = () => {
    const counterparty = getCounterpartyDetailsFromStore({
      description,
      peerPaymentCounterpartyId,
      recentUsers,
      entityMap,
    });
    // Extension App Transactions
    const isDiscordBotTx = sourceApp === TRANSACTION_SOURCE_APPS.DISCORD;
    const isTelegramBotTx = sourceApp === TRANSACTION_SOURCE_APPS.TELEGRAM;

    // const isTwitchExtensionTx = sourceApp === TRANSACTION_SOURCE_APPS.TWITCH;
    // const isBrowserExtensionTx = sourceApp === TRANSACTION_SOURCE_APPS.BROWSER_EXTENSION;
    const cleanDiscordTelegramUsername = (username: string) => {
      let finalUsername = username;

      // If the username includes a : it means it's a discord/telegram username
      // and we must handle it by only showing the user's discord/telegram username
      // before the : symbol
      if (finalUsername && finalUsername.includes(':')) {
        finalUsername = finalUsername.split(':')[0];
      }

      // Fallback in case any users have an email address interface
      if (finalUsername && finalUsername.includes('@')) {
        finalUsername = finalUsername.split('@')[0];
      }

      return finalUsername;
    };

    let { name } = counterparty || {};

    if (isDiscordBotTx || isTelegramBotTx) {
      name = cleanDiscordTelegramUsername(name);
    }

    // Normal Wallet Transactions
    if (flow === TRANSACTION_FLOWS.CREDIT) {
      return `${name || 'Someone'} paid you`;
    }

    return `You paid ${name}`;
  };

  return (
    <TouchableRipple
      testID={testID}
      style={[
        styles.optionWrapper,
        {
          borderBottomColor: theme.colors.neutralBorder,
        },
      ]}
      rippleColor={theme.colors.listItemRipple}
      onPress={onPress}
    >
      <View style={styles.leftSide}>
        <TransactionBadge
          type={type}
          status={status}
          sourceApp={sourceApp}
          counterparty={counterparty}
          listItemDetails={listItemDetails}
          theme={theme}
          styles={styles}
        />
        <View style={styles.detailsWrapper}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              {
                color: theme.colors.listItemText,
              },
            ]}
          >
            {type === TRANSACTION_TYPES.PEER_PAYMENT ? getPeerPaymentTitle() : listItemDetails.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.description,
              {
                color: theme.colors.listItemDescription,
              },
            ]}
          >
            {isTxFromBots ? (
              <>
                {isDiscordBotTx && 'Discord Transaction'}
                {isTelegramBotTx && 'Telegram Transaction'}
              </>
            ) : (
              <>{descText}</>
            )}
          </Text>
        </View>
      </View>
      <View style={styles.rightSide}>
        <Text style={amountTextStyles}>
          <>
            {status !== TRANSACTION_STATUS.ERROR && status !== TRANSACTION_STATUS.FAILED && showSign}
            {formatAmount}
            <Text
              style={[
                styles.satsText,
                {
                  color: theme.colors.listItemText,
                },
              ]}
            >
              &nbsp;sats
            </Text>
          </>
        </Text>
        {createdAt && (
          <Text
            style={[
              styles.description,
              {
                color: theme.colors.listItemDescription,
              },
            ]}
          >
            {formatDateTime}
          </Text>
        )}
      </View>
    </TouchableRipple>
  );
});
