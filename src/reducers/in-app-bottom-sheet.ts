/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOAD_WEBPAGE,
  CLEAR_IN_APP_BOTTOM_SHEET,
  LOAD_BOTTOM_SHEET_COMPONENT,
  SET_BOTTOM_SHEET_CUSTOM_CLEAR,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  webpage: null,
  component: null,
  displayTitle: null,
  customTopHandler: null,
  customHeight: null,
  injectedJS: '',
  onMessage: null,
  customClear: null,
  draggableContent: true,
};

export const inAppBottomSheetReducer = (
  state: Record<string, any> = initialState,
  action: Action
): Record<string, any> => {
  switch (action.type) {
    case LOAD_WEBPAGE:
      return {
        ...state,
        component: null,
        webpage: action.payload.data.url,
        displayTitle: action.payload.data.displayTitle,
        isShareButtonVisible: action.payload.data.isShareButtonVisible,
        customTopHandler: action.payload.data.customTopHandler,
        injectedJS: action.payload.data.injectedJS,
        onMessage: action.payload.data.onMessage,
      };

    case LOAD_BOTTOM_SHEET_COMPONENT:
      return {
        ...state,
        webpage: null,
        component: action.payload.data.component,
        displayTitle: action.payload.data.displayTitle,
        customTopHandler: action.payload.data.customTopHandler,
        customHeight: action.payload.data.customHeight,
        customClear: action.payload.data.customClear,
        draggableContent: action.payload.data.draggableContent,
      };

    case SET_BOTTOM_SHEET_CUSTOM_CLEAR:
      return { ...state, customClear: action.payload.data.customClear };

    case CLEAR_IN_APP_BOTTOM_SHEET:
      return { ...initialState };

    default:
      return state;
  }
};
