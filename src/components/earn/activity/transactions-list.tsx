/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, RefreshControl, SectionList, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Hooks
import { useEarnActivityTransactions } from '../../../hooks/query/useEarnActivityTransactions';
import { useAppDispatch } from '../../../hooks/redux';

// Actions
import { goToTransactionDetails } from '../../../actions/pageview';

// Constants
import { ACTIVITY_ROUTE, HOME_ROUTE, TRANSACTION_DETAILS_ROUTE } from '../../../constants/routes';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { TRANSACTION_FLOWS, TRANSACTION_TYPES } from '../../../constants/transactions';
import { OffersActivityModalEnum, OffersActivityStatusEnum } from '../../../constants/offers-activity';
import { spacing, typo } from '../../../theme';

// Utils
import { navigate } from '../../../router/navigation-service';
import { toastError } from '../../../utils/toast';
import { isOlderThanDays } from '../../../utils/datetime';

// Selectors
import { selectTheme } from '../../../selectors/theme';

// Components
import { EarnActivityListItem } from '../../earn-activity-list-item';
import { EarnActivityEmptyScreen } from './empty-screen';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';

// Assets
import statsCardsImg from '../../../assets/images/sats-cards.png';

// Types
import { EarnActivityTransaction } from '../../../types/earn-activity';

export const DEFAULT_PAGE_SIZE: number = 20;

const SatsCardsImage = styled.Image`
  width: 274px;
  height: 142px;
`;

const LookingForWrapper = styled.View`
  margin-top: ${spacing.regular}px;
  align-items: center;
  gap: 8px;
  margin-bottom: ${spacing.regular * 2}px;
`;

const LookingForInnerWrapper = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const LookingFor = styled(PrimaryLabel)`
  margin-top: ${spacing.regular}px;
  font-size: ${typo.size.tiny}px;
`;

const LookNoMore = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
`;

const Arrow = styled(PrimaryLabel)`
  font-size: ${typo.size.medium}px;
`;

const OlderActivities = () => (
  <LookingForWrapper>
    <LookingFor>Looking for activities older than 60 days?</LookingFor>
    <TouchableOpacity onPress={() => navigate(ACTIVITY_ROUTE, { stack: true })}>
      <LookingForInnerWrapper>
        <LookNoMore>Transaction History </LookNoMore>
        <Arrow>&#x2192;</Arrow>
      </LookingForInnerWrapper>
    </TouchableOpacity>
  </LookingForWrapper>
);

export const ActivityTransactionsList = ({
  onItemClicked,
  onRefresh,
}: {
  onItemClicked: ({
    payableFrom,
    reason,
    type,
  }: {
    payableFrom?: string;
    reason?: string;
    type: OffersActivityModalEnum;
  }) => void;
  onRefresh: () => void;
}) => {
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const {
    transactions,
    isFetching,
    fetchNextPage,
    hasNextPage,
    refetch: refetchTransactions,
  } = useEarnActivityTransactions();

  const goToTransaction = useCallback(
    (transaction: EarnActivityTransaction) => {
      if (!transaction.payoutData) {
        toastError('Something went wrong. Please try again later.');
        return;
      }
      dispatch(goToTransactionDetails(transaction));
      navigate(TRANSACTION_DETAILS_ROUTE, {
        ...transaction,
        flow: TRANSACTION_FLOWS.CREDIT,
        createdAt: transaction.payoutData.zbdTxSettledAt,
        id: transaction.payoutData.zbdTxId,
        type: TRANSACTION_TYPES.SYSTEM,
        amount: Number(transaction.amount) * 1000,
      });
    },
    [dispatch]
  );

  const goHome = useCallback(() => navigate(HOME_ROUTE), []);

  const onPress = useCallback(
    (trx: EarnActivityTransaction) => {
      switch (trx.status) {
        case OffersActivityStatusEnum.REVIEW: {
          onItemClicked({ type: OffersActivityModalEnum.REVIEW });
          break;
        }
        case OffersActivityStatusEnum.PENDING: {
          onItemClicked({ type: OffersActivityModalEnum.PENDING, payableFrom: trx.payableFrom });
          break;
        }
        case OffersActivityStatusEnum.PENDING_VERIFICATION: {
          onItemClicked({ type: OffersActivityModalEnum.PENDING_VERIFICATION });
          break;
        }
        case OffersActivityStatusEnum.REJECTED: {
          onItemClicked({ type: OffersActivityModalEnum.REJECTED, reason: trx.reason });
          break;
        }
        default: {
          goToTransaction(trx);
          break;
        }
      }
    },
    [goToTransaction, onItemClicked]
  );

  const handleRefresh = useCallback(() => {
    refetchTransactions();
    onRefresh();
  }, [refetchTransactions, onRefresh]);

  const transactionsWithExtraElement = useMemo(() => {
    if (hasNextPage) return transactions;
    return [
      ...transactions,
      {
        id: 'last',
        isLast: true,
      },
    ];
  }, [transactions, hasNextPage]);

  const listSections = useMemo(
    () => (transactions.length ? [{ data: transactionsWithExtraElement }] : []),
    [transactions, transactionsWithExtraElement]
  );

  if (isFetching && transactions.length === 0) {
    return <ActivityIndicator color={theme.colors.paymentDetailsLoader} size={60} />;
  }

  return (
    <SectionList
      showsVerticalScrollIndicator={false}
      keyExtractor={(item) => item.id}
      sections={listSections}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={handleRefresh}
          tintColor={theme.colors.loaderBrand}
          progressBackgroundColor={theme.colors.loaderBrand}
        />
      }
      onEndReached={() => hasNextPage && fetchNextPage()}
      ListEmptyComponent={() => (
        <EarnActivityEmptyScreen
          title="Find great deals, and earn some sats!"
          description="Search hundreds of games, offers and deals and earn sats for each completed quest."
          image={<SatsCardsImage resizeMode={RESIZE_CONTAIN} source={statsCardsImg} />}
          onClick={goHome}
          buttonLabel="Earn Now!"
        />
      )}
      renderItem={({ item: trx }) => {
        if ('isLast' in trx && trx.isLast) return <OlderActivities />;
        const trxData = trx as EarnActivityTransaction;
        if (trxData.status === OffersActivityStatusEnum.REJECTED) {
          const timeForReviewPassed = isOlderThanDays(trxData.completedAt, 7);
          if (!timeForReviewPassed) {
            trxData.status = OffersActivityStatusEnum.REVIEW;
          }
        }
        return <EarnActivityListItem {...trxData} onPress={() => onPress(trxData)} />;
      }}
      renderSectionHeader={() => null}
    />
  );
};
