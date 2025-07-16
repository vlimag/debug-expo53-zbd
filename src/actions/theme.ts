/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { LIGHT_THEME, DARK_THEME } from '../constants/themes';
import { setStatusBarPrimary } from '../utils/status-bar';
import { SET_DARK_THEME, SET_LIGHT_THEME, SET_LOCALSTORAGE_THEME } from '../constants/actions';
import { saveThemeToLocalStorage, getThemeFromLocalStorage } from '../utils/theme';
import type { Dispatch, GetState, ThunkAction } from '../types/redux';

export const setLightTheme = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  await saveThemeToLocalStorage(LIGHT_THEME);
  setStatusBarPrimary({
    type: LIGHT_THEME,
    colors: state.theme.colors,
  });
  dispatch({
    type: SET_LIGHT_THEME,
    payload: {},
  });
};

export const setDarkTheme = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  await saveThemeToLocalStorage(DARK_THEME);
  setStatusBarPrimary({
    type: DARK_THEME,
    colors: state.theme.colors,
  });
  dispatch({
    type: SET_DARK_THEME,
    payload: {},
  });
};

export const setLocalStorageTheme = (): ThunkAction => async (dispatch: Dispatch) => {
  // Get Theme
  let theme = await getThemeFromLocalStorage();

  if (!theme || (theme !== LIGHT_THEME && theme !== DARK_THEME)) {
    theme = LIGHT_THEME;
  }
  // Dispatch
  dispatch({
    type: SET_LOCALSTORAGE_THEME,
    payload: theme,
  });
};
