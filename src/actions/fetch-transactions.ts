/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Actions
import {
  FETCH_TRANSACTIONS_ERROR,
  FETCH_TRANSACTIONS_REQUEST,
  FETCH_TRANSACTIONS_SUCCESS,
  FETCH_MORE_TRANSACTIONS_ERROR,
  FETCH_MORE_TRANSACTIONS_REQUEST,
  FETCH_MORE_TRANSACTIONS_SUCCESS,
  FETCH_BTS_TOP_UP_TXS_REQ,
  FETCH_BTS_TOP_UP_TXS_SUCCESS,
  FETCH_BTS_TOP_UP_TXS_ERROR,
} from '../constants/actions';
import { fetchUsersByUserIds } from './fetch-users-by-user-ids';
import { fetchEntitiesById } from './fetch-entities-by-id';

// Constants
import { DEFAULT_PAGE_SIZE } from '../constants/fetch-transactions';
import { TRANSACTION_TYPES } from '../constants/transactions';

// Services
import { getTransactions, getRecentBitstampTxs } from '../services/api';

// Utils
import { toastError } from '../utils/toast';
import { zebe } from '../utils/zebe';
import { handleEarnTransactionEvents } from '../utils/earn';

// Types
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { FetchTransactionDataType } from '../types/wallet/transaction';

const fetchTransactionsError = (error: ErrorType): Action => ({
  type: FETCH_TRANSACTIONS_ERROR,
  payload: { error },
});

const fetchTransactionsRequest = (): Action => ({
  type: FETCH_TRANSACTIONS_REQUEST,
  payload: {},
});

const fetchTransactionsSuccess = (data: FetchTransactionDataType): Action => ({
  type: FETCH_TRANSACTIONS_SUCCESS,
  payload: data,
});

export const fetchTransactions =
  (page: number, pageSize: number | null | undefined = DEFAULT_PAGE_SIZE): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const {
      account: { data: accountData },
    } = getState();
    if (accountData?.id) {
      dispatch(fetchTransactionsRequest());

      const [err, response] = await zebe(getTransactions(page - 1, pageSize));

      if (err) {
        dispatch(fetchTransactionsError(err));
        toastError('We were unable to get your latest transactions.', {
          route: err.route,
          method: err.method,
          code: err.code,
          message: err.message,
        });
      }
      if (response) {
        const {
          data: {
            data: { results, total, preferredCurrencyISOCode },
          },
        } = response;

        const { peerPayment } = getState();
        const { recentUsers } = peerPayment;

        const fetchUserTxDetails = [];

        results.forEach((transaction) => {
          if (transaction.type !== TRANSACTION_TYPES.PEER_PAYMENT) {
            return;
          }

          let counterPartyUserId;

          // =========================================================
          // === DEPRECATED IN FAVOR OF `peerPaymentCounterpartyId`===
          // =========================================================
          //
          // On peer payments, the descrption is used as a forwarder of counterparty IDs
          // we use this ID to fetch the user's public information such as image/name/gamertag
          // format = `peerPaymentCounterpartyId::44132-23123232-3232-aaaa`
          //
          // If the transaction is of peer payment type but it does
          // not have a `peerPaymentCounterpartyId`, then it means it's
          // one of the older transactions that use the special description pattern
          //
          // =========================================================
          // === DEPRECATED IN FAVOR OF `peerPaymentCounterpartyId`===
          // =========================================================

          if (!transaction.peerPaymentCounterpartyId) {
            counterPartyUserId = transaction.description && transaction.description.split('::')[1];
          } else {
            counterPartyUserId = transaction.peerPaymentCounterpartyId;
          }

          const userExistsInStore = recentUsers.filter((user) => counterPartyUserId === user.id).length;

          if (!userExistsInStore) {
            fetchUserTxDetails.push(counterPartyUserId);
          }
        });

        if (fetchUserTxDetails.length > 0) {
          dispatch(fetchUsersByUserIds(fetchUserTxDetails));
          dispatch(fetchEntitiesById(fetchUserTxDetails));
        }

        dispatch(
          fetchTransactionsSuccess({
            total,
            txTotal: total,
            currency: preferredCurrencyISOCode,
            results: results.filter((transaction) => transaction.amount !== '0'),
          })
        );
        handleEarnTransactionEvents(results);
        return { results, total, currency: preferredCurrencyISOCode };
      }
    }
  };

const fetchMoreTransactionsError = (error: ErrorType): Action => ({
  type: FETCH_MORE_TRANSACTIONS_ERROR,
  payload: { error },
});

const fetchMoreTransactionsRequest = (): Action => ({
  type: FETCH_MORE_TRANSACTIONS_REQUEST,
  payload: {},
});

const fetchMoreTransactionsSuccess = (data: FetchTransactionDataType): Action => ({
  type: FETCH_MORE_TRANSACTIONS_SUCCESS,
  payload: data,
});

export const fetchMoreTransactions =
  (page: number, pageSize: number | null | undefined = DEFAULT_PAGE_SIZE): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    dispatch(fetchMoreTransactionsRequest());

    const [err, response] = await zebe(getTransactions(page - 1, pageSize));
    if (err) {
      dispatch(fetchMoreTransactionsError(err));
    }

    if (response) {
      const {
        data: {
          data: { results, total },
        },
      } = response;

      const { peerPayment } = getState();
      const { recentUsers } = peerPayment;

      const fetchUserTxDetails = [];

      results.forEach((transaction) => {
        if (transaction.type !== TRANSACTION_TYPES.PEER_PAYMENT) {
          return;
        }

        let counterPartyUserId;

        // =========================================================
        // === DEPRECATED IN FAVOR OF `peerPaymentCounterpartyId`===
        // =========================================================
        //
        // On peer payments, the descrption is used as a forwarder of counterparty IDs
        // we use this ID to fetch the user's public information such as image/name/gamertag
        // format = `peerPaymentCounterpartyId::44132-23123232-3232-aaaa`
        //
        // If the transaction is of peer payment type but it does
        // not have a `peerPaymentCounterpartyId`, then it means it's
        // one of the older transactions that use the special description pattern
        //
        // =========================================================
        // === DEPRECATED IN FAVOR OF `peerPaymentCounterpartyId`===
        // =========================================================

        if (!transaction.peerPaymentCounterpartyId) {
          counterPartyUserId = transaction.description && transaction.description.split('::')[1];
        } else {
          counterPartyUserId = transaction.peerPaymentCounterpartyId;
        }

        const userExistsInStore = recentUsers.filter((user) => counterPartyUserId === user.id).length;

        if (!userExistsInStore) {
          fetchUserTxDetails.push(counterPartyUserId);
        }
      });

      if (fetchUserTxDetails.length > 0) {
        dispatch(fetchUsersByUserIds(fetchUserTxDetails));
      }

      dispatch(
        fetchMoreTransactionsSuccess({
          results,
          total,
          txTotal: total,
        })
      );

      return { results, total };
    }
  };

const fetchRecentBitstampTxsError = (error: ErrorType): Action => ({
  type: FETCH_BTS_TOP_UP_TXS_ERROR,
  payload: { error },
});

const fetchRecentBitstampTxsRequest = (): Action => ({
  type: FETCH_BTS_TOP_UP_TXS_REQ,
  payload: {},
});

const fetchRecentBitstampTxsSuccess = (data: FetchTransactionDataType): Action => ({
  type: FETCH_BTS_TOP_UP_TXS_SUCCESS,
  payload: data,
});

export const fetchRecentBitstampTxs = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchRecentBitstampTxsRequest());

  const [err, response] = await zebe(getRecentBitstampTxs());

  if (err) {
    dispatch(fetchRecentBitstampTxsError(err));
  }

  if (response) {
    const {
      data: {
        data: { results, total },
      },
    } = response;

    dispatch(
      fetchRecentBitstampTxsSuccess({
        results,
        total,
        txTotal: total,
      })
    );

    return {
      results,
      total,
    };
  }
};
