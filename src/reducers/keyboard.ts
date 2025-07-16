import { ZERO, PAY_REQUEST_KEYBOARD_TYPE } from '../constants/keyboard';
import { SATOSHI_UNIT } from '../constants/units';
import {
  LOGOUT,
  RESET_KEYBOARD,
  SET_KEYBOARD_KIND,
  SET_KEYBOARD_AMOUNT,
  SET_KEYBOARD_PAYLOAD,
  TOGGLE_KEYBOARD_UNIT,
  DELETE_KEYBOARD_AMOUNT,
  SET_KEYBOARD_FORM_SUBMISSION,
  RESET_KEYBOARD_FORM_SUBMISSION,
} from '../constants/actions';
import type { KeyboardReducerRootType } from '../types/keyboard';
import type { Action } from '../types/redux';

export const initialState: KeyboardReducerRootType = {
  amount: ZERO,
  payload: null,
  unit: SATOSHI_UNIT,
  isFormSubmitted: false,
  kind: PAY_REQUEST_KEYBOARD_TYPE,
  label: SATOSHI_UNIT,
};

export const keyboardReducer = (
  state: KeyboardReducerRootType = initialState,
  action: Action
): KeyboardReducerRootType => {
  switch (action.type) {
    case SET_KEYBOARD_AMOUNT:
      return { ...state, amount: action.payload.amount };

    case TOGGLE_KEYBOARD_UNIT:
      return { ...state, amount: ZERO, unit: action.payload.unit, label: action.payload.label };

    case SET_KEYBOARD_KIND:
      return { ...initialState, kind: action.payload.kind };

    case DELETE_KEYBOARD_AMOUNT:
      return { ...state, amount: action.payload.amount };

    case SET_KEYBOARD_FORM_SUBMISSION:
      return { ...state, isFormSubmitted: true };

    case RESET_KEYBOARD_FORM_SUBMISSION:
      return { ...state, isFormSubmitted: false, payload: null };

    case SET_KEYBOARD_PAYLOAD:
      return { ...state, payload: action.payload.payload };

    case RESET_KEYBOARD:
      return { ...state, amount: ZERO };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
