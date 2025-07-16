/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import moment from 'moment';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Text, View, Share, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';

// Components
import { QRCode } from '../components/qrcode';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { BottomActions } from '../components/bottom-actions';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Selector
import { selectTheme } from '../selectors/theme';
import { selectWallet } from '../selectors/wallet';

// Actions
import { fetchWallet } from '../actions/fetch-wallet';

// Utils
import { pop } from '../router/navigation-service';
import { typo, spacing } from '../theme';
import { formatMsatToSat } from '../utils/amounts';
import { saveToClipboard } from '../utils/clipboard';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { toastSuccess, toastError } from '../utils/toast';

// Constants
import { ICONS } from '../constants/icons';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { useInvoiceSocket } from '../hooks/useInvoiceSocket';
import { useAppDispatch } from '../hooks/redux';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrWrapper: {
    paddingTop: 40,
    paddingBottom: 20,
  },
  statusWrapper: {
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 25,
    justifyContent: 'space-between',
    paddingVertical: 1.5 * spacing.base,
  },
  statusText: {
    fontSize: typo.size.tiny,
    fontFamily: typo.main.medium,
    paddingLeft: spacing.base,
    letterSpacing: typo.letterSpacing.loose,
  },
  timerText: {
    fontSize: typo.size.tiny,
    fontFamily: typo.main.semiBold,
    paddingLeft: spacing.base,
    letterSpacing: typo.letterSpacing.loose,
  },
  leftStatusWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  rightStatusWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  amountText: {
    textAlign: 'center',
    fontSize: typo.size.medium,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.looser,
  },
  descriptionText: {
    paddingTop: 5,
    textAlign: 'center',
    fontSize: typo.size.regular,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.looser,
  },
});

type Props = {
  route: Record<string, any>;
};

export function InvoiceQRScreen({
  route: {
    params: { invoice, amount, expiresAt, description },
  },
}: Props) {
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const { data: walletData } = useSelector(selectWallet);
  useInvoiceSocket(walletData, invoice);
  useAndroidBackButton();

  async function copyToClipboard() {
    await saveToClipboard(invoice);
    toastSuccess('Invoice copied to clipboard');
  }

  function close() {
    pop(2);
  }

  useEffect(() => {
    dispatch(fetchWallet());
    copyToClipboard();
  }, []);
  const formattedAmount = formatMsatToSat(amount);
  const formattedDescription = description;
  return (
    <ScreenWrapperContainer
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.invoiceQRBackground,
        },
      ]}
    >
      <NavBarContainer title="Scan to Pay" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={close} />
      <ScrollView
        style={styles.content}
        contentContainerStyle={[
          styles.contentContainer,
          {
            backgroundColor: theme.colors.invoiceQRBackground,
          },
        ]}
      >
        <TopPadding />
        <View
          style={[
            styles.statusWrapper,
            {
              backgroundColor: theme.colors.invoiceQRLoadingBackground,
            },
          ]}
        >
          <View style={styles.leftStatusWrapper}>
            <ActivityIndicator size={20} color={theme.colors.invoiceQRLoadingIcon} />
            <Text
              style={[
                styles.statusText,
                {
                  color: theme.colors.invoiceQRLoadingText,
                },
              ]}
            >
              Waiting for Payment
            </Text>
          </View>
          <View style={styles.rightStatusWrapper}>
            <Timer expiresAt={expiresAt} onExpire={close} />
          </View>
        </View>
        <View style={styles.qrWrapper}>
          <QRCode value={`lightning:${invoice}`.toUpperCase()} />
        </View>
        <View>
          <Text
            style={[
              styles.amountText,
              {
                color: theme.colors.listItemText,
              },
            ]}
          >
            {formattedAmount} satoshis
          </Text>
          <Text
            style={[
              styles.descriptionText,
              {
                color: theme.colors.listItemDescription,
              },
            ]}
          >
            {formattedDescription}
          </Text>
        </View>
      </ScrollView>
      <BottomActions
        isFixed
        hasTwoButtons
        isVertical={false}
        buttonTwoLabel="Share"
        buttonOneLabel="Copy"
        buttonOneType={PRIMARY_BUTTON}
        buttonTwoOnPress={handleShare}
        buttonTwoIcon={ICONS.SHARE_2}
        buttonOneIcon={ICONS.CLIPBOARD}
        buttonTwoType={PRIMARY_BUTTON}
        buttonOneOnPress={copyToClipboard}
      />
    </ScreenWrapperContainer>
  );

  async function handleShare() {
    const message = `Payment request for ${formatMsatToSat(amount)} satoshis -- ${invoice}`;

    try {
      const result = await Share.share({
        message,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      toastError('Sharing did not work. Please try again.');
    }
  }
}
export function Timer({ onExpire, expiresAt: exp }: { onExpire: () => void; expiresAt: string }) {
  const theme = useSelector(selectTheme);
  const expiresAt = useMemo(() => Date.parse(exp), [exp]);
  const [text, setText] = useState<string>('');
  const expirationTimer = useRef(null);

  useEffect(() => {
    expirationTimer.current = setInterval(() => {
      const expiresIn = moment.duration(expiresAt - Date.now() - 1000);

      if (expiresIn.asSeconds() <= 0) {
        // force the user out of the page once the invoice has expired
        clearInterval(expirationTimer.current);
        onExpire();
      } else {
        // otherwise update the duration text
        const secondsToExpiration = expiresIn.seconds();
        const secondsText = secondsToExpiration < 10 ? `0${secondsToExpiration}` : secondsToExpiration;
        const minutesToExpiration = expiresIn.minutes();
        const minutesText = minutesToExpiration < 10 ? `0${minutesToExpiration}` : minutesToExpiration;
        const durationText = `${minutesText}:${secondsText}`;
        setText(durationText);
      }
    }, 1000);
    return () => {
      clearInterval(expirationTimer.current);
    };
  }, [exp]);
  return (
    <Text
      style={[
        styles.timerText,
        {
          color: theme.colors.primaryText,
        },
      ]}
    >
      {text}
    </Text>
  );
}
