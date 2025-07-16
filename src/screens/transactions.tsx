/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { View, Text, StyleSheet, SectionList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';

// Actions
import { fetchBTCUSD } from '../actions/fiat-price';
import { goToTransactionDetails } from '../actions/pageview';
import { fetchTransactions, fetchMoreTransactions } from '../actions/fetch-transactions';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectWallet } from '../selectors/wallet';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TransactionListItem } from '../components/transaction-list-item';

// Constants
import { TRANSACTION_DETAILS_ROUTE } from '../constants/routes';
import { DEFAULT_PAGE_SIZE } from '../constants/fetch-transactions';
import { colors, typo } from '../theme';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useAppDispatch } from '../hooks/redux';

// Utils
import { navigate } from '../router/navigation-service';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.offWhite2,
  },
  contentContainerStyle: {
    paddingBottom: 40,
  },
  noTransactionsWrapper: {
    flex: 1,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  loadingTransactionsWrapper: {
    flex: 1,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  noTransactionsText: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
});

export const TransactionsScreen = memo(() => {
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const {
    isFetching,
    isTransactionsFetching,
    data: { transactions = [], txTotal },
  } = useSelector(selectWallet);
  const [txPage, setTxPage] = useState(1);
  const [loadedInitialData, setLoadedInitialData] = useState(false);

  const hasTransactions = useMemo(() => transactions.length > 0, [transactions]);
  const txsToShow = useMemo(() => txPage * DEFAULT_PAGE_SIZE, [txPage]);

  useAndroidBackButton();

  const handleInitScreen = useCallback(async () => {
    await dispatch(fetchTransactions(1));
    setTimeout(() => setLoadedInitialData(true), 300);
    dispatch(fetchBTCUSD());
  }, [dispatch]);

  useEffect(() => {
    handleInitScreen();
  }, [dispatch]);

  const refreshTransactions = useCallback(() => {
    setTxPage(1);
    dispatch(fetchTransactions(1));
  }, [dispatch]);

  const goToTransaction = useCallback(
    (transaction) => {
      dispatch(goToTransactionDetails(transaction));
      navigate(TRANSACTION_DETAILS_ROUTE, transaction);
    },
    [dispatch]
  );

  const fetchMore = useCallback(() => {
    if (!isFetching && !isTransactionsFetching && txsToShow < txTotal) {
      setTxPage((curr) => {
        const newPage = curr + 1;

        if (newPage * DEFAULT_PAGE_SIZE > transactions.length) {
          dispatch(fetchMoreTransactions(newPage));
        }

        return newPage;
      });
    }
  }, [dispatch, isFetching, isTransactionsFetching, txsToShow, txTotal, transactions.length]);

  // Loading with transactions available
  if ((isFetching || isTransactionsFetching) && (!hasTransactions || !loadedInitialData)) {
    return (
      <View
        style={[
          styles.loadingTransactionsWrapper,
          {
            borderTopColor: theme.colors.listItemBorder,
            borderBottomColor: theme.colors.listItemBorder,
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <ActivityIndicator color={theme.colors.paymentDetailsLoader} size={60} />
      </View>
    );
  }

  // No transactions available (and not loading)
  if (!hasTransactions) {
    return (
      <View
        style={[
          styles.noTransactionsWrapper,
          {
            borderTopColor: theme.colors.listItemBorder,
            borderBottomColor: theme.colors.listItemBorder,
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <Text
          style={[
            styles.noTransactionsText,
            {
              color: theme.colors.listItemDescription,
            },
          ]}
        >
          No Transactions
        </Text>
      </View>
    );
  }

  return (
    <ScreenWrapperContainer style={[styles.wrapper, { backgroundColor: theme.colors.background }]}>
      <SectionList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.contentContainerStyle, { backgroundColor: theme.colors.background }]}
        keyExtractor={(item) => item.id}
        sections={[
          {
            title: 'Completed',
            data: transactions.slice(0, txsToShow),
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isTransactionsFetching}
            onRefresh={refreshTransactions}
            colors={[colors.magicBlue]}
          />
        }
        onEndReached={fetchMore}
        renderItem={({ item: trx }) => (
          <TransactionListItem {...trx} testID={trx.id} onPress={() => goToTransaction(trx)} />
        )}
        renderSectionHeader={() => null}
      />
    </ScreenWrapperContainer>
  );
});
