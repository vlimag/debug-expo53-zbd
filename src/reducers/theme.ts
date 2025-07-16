/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { DARK_THEME, LIGHT_THEME } from '../constants/themes';
import { themes } from '../theme/themes';
import { SET_DARK_THEME, SET_LIGHT_THEME, SET_LOCALSTORAGE_THEME } from '../constants/actions';
import type { ThemeRootType } from '../types/theme/theme';
import type { Action } from '../types/redux';
// Default state for reducer
const defaultColorScheme = LIGHT_THEME;

export const initialState: ThemeRootType = {
  type: defaultColorScheme,
  colors: themes[defaultColorScheme],
};

// THEME reducer switch
export const themeReducer = (state: ThemeRootType = initialState, action: Action): ThemeRootType => {
  switch (action.type) {
    // Dark
    case SET_DARK_THEME:
      return { ...state, colors: themes[DARK_THEME], type: DARK_THEME };

    // Light
    case SET_LIGHT_THEME:
      return { ...state, colors: themes[LIGHT_THEME], type: LIGHT_THEME };

    // Local Storage
    case SET_LOCALSTORAGE_THEME:
      return { ...state, type: action.payload, colors: themes[action.payload] };

    // Default
    default:
      return state;
  }
};
