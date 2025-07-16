/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { getEntitiesById } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_ENTITIES_BY_ID_SUCCESS,
  FETCH_ENTITIES_BY_ID_REQUEST,
  FETCH_ENTITIES_BY_ID_ERROR,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchEntitiesByIdError = (error: ErrorType): Action => ({
  type: FETCH_ENTITIES_BY_ID_ERROR,
  payload: {
    error,
  },
});

const fetchEntitiesByIdRequest = (): Action => ({
  type: FETCH_ENTITIES_BY_ID_REQUEST,
  payload: {},
});

const fetchEntitiesByIdSuccess = (data: Array<Record<string, any>>): Action => ({
  type: FETCH_ENTITIES_BY_ID_SUCCESS,
  payload: data,
});

export const fetchEntitiesById =
  (userIds: Array<string>): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchEntitiesByIdRequest());
    const [err, result] = await zebe(getEntitiesById(userIds));

    if (err) {
      dispatch(fetchEntitiesByIdError(err));
    }

    if (result) {
      const { data } = result;
      dispatch(fetchEntitiesByIdSuccess(data.data || []));
      return data.data;
    }

    return null;
  };
