/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React from 'react';
import {
  LOAD_WEBPAGE,
  CLEAR_IN_APP_BOTTOM_SHEET,
  LOAD_BOTTOM_SHEET_COMPONENT,
  SET_BOTTOM_SHEET_CUSTOM_CLEAR,
} from '../constants/actions';
import { closeBottomSheet } from '../utils/in-app-bottom-sheet';
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';

export type BottomSheetComponentProps = {
  component?: () => React.JSX.Element;
  customTopHandler?: () => React.JSX.Element;
  displayTitle?: string;
  customHeight?: number;
  customClear?: (...args: Array<any>) => any;
  draggableContent?: boolean;
};

export const loadWebPageAction = (
  url: string,
  displayTitle: string,
  isShareButtonVisible: Boolean = true,
  injectedJS: string = '',
  onMessage: (...args: Array<any>) => any = () => {}
): Action => ({
  type: LOAD_WEBPAGE,
  payload: {
    data: {
      url,
      displayTitle,
      isShareButtonVisible,
      injectedJS,
      onMessage,
    },
  },
});

export const loadBottomSheetComponent = ({
  component,
  displayTitle,
  customTopHandler,
  customHeight,
  customClear,
  draggableContent,
}: BottomSheetComponentProps): Action => ({
  type: LOAD_BOTTOM_SHEET_COMPONENT,
  payload: {
    data: {
      component,
      customTopHandler,
      displayTitle,
      customHeight,
      customClear,
      draggableContent: draggableContent ?? true,
    },
  },
});

export const setCustomClear = (customClear: (...args: Array<any>) => any): Action => ({
  type: SET_BOTTOM_SHEET_CUSTOM_CLEAR,
  payload: {
    data: {
      customClear,
    },
  },
});

const clearBottomSheetSuccess = (): Action => ({
  type: CLEAR_IN_APP_BOTTOM_SHEET,
  payload: null,
});

export const clearBottomSheet = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  const {
    inAppBottomSheet: { customClear },
  } = getState();
  closeBottomSheet();
  dispatch(clearBottomSheetSuccess());
  setTimeout(() => {
    customClear?.();
  }, 50);
};
