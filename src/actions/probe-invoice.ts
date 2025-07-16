/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { PROBE_INVOICE_ERROR, PROBE_INVOICE_REQUEST, PROBE_INVOICE_SUCCESS } from '../constants/actions';
import { postProbeInvoice } from '../services/api';
import { zebe } from '../utils/zebe';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { ProbeInvoiceParams, ProbeInvoiceType } from '../types/wallet/invoice';

const probeInvoiceError = (error: ErrorType): Action => ({
  type: PROBE_INVOICE_ERROR,
  payload: {
    error,
  },
});

const probeInvoiceRequest = (): Action => ({
  type: PROBE_INVOICE_REQUEST,
  payload: {},
});

const probeInvoiceSuccess = (data: ProbeInvoiceType): Action => ({
  type: PROBE_INVOICE_SUCCESS,
  payload: data,
});

export const probeInvoice =
  ({ invoice, destination, amount }: ProbeInvoiceParams): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(probeInvoiceRequest());
    const [error, result] = await zebe(
      postProbeInvoice({
        invoice,
        destination,
        amount,
      })
    );

    if (error) {
      dispatch(probeInvoiceError(error));
    }

    if (result) {
      const { data } = result;
      dispatch(probeInvoiceSuccess(data.data));
      return data.data;
    }
  };
