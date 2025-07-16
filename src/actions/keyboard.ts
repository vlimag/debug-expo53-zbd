import type { ThunkAction, Action, Dispatch, GetState } from '../types/redux';
import { FIAT_UNIT, SATOSHI_UNIT } from '../constants/units';
import { ZERO, DOT, ZERO_DOT, WITHDRAW_REQUEST_KEYBOARD_TYPE } from '../constants/keyboard';
import {
  RESET_KEYBOARD,
  SET_KEYBOARD_KIND,
  SET_KEYBOARD_AMOUNT,
  TOGGLE_KEYBOARD_UNIT,
  SET_KEYBOARD_PAYLOAD,
  DELETE_KEYBOARD_AMOUNT,
  SET_KEYBOARD_FORM_SUBMISSION,
  RESET_KEYBOARD_FORM_SUBMISSION,
} from '../constants/actions';
import { selectCurrencyCode } from '../selectors/currency';

export const setKeyboardFormComplete = (): Action => ({
  type: SET_KEYBOARD_FORM_SUBMISSION,
  payload: {},
});

export const resetKeyboardFormComplete = (): Action => ({
  type: RESET_KEYBOARD_FORM_SUBMISSION,
  payload: {},
});

export const resetKeyboardData = (): Action => ({
  type: RESET_KEYBOARD,
  payload: {},
});

export const setKeyboardKind = (kind: string): Action => ({
  type: SET_KEYBOARD_KIND,
  payload: {
    kind,
  },
});

export const setKeyboardAmountFast = (number: string): Action => ({
  type: SET_KEYBOARD_AMOUNT,
  payload: {
    amount: number,
  },
});

export const setKeyboardPayload = (payload: Record<string, any>): Action => ({
  type: SET_KEYBOARD_PAYLOAD,
  payload: {
    payload,
  },
});

export const toggleKeyboardUnit: () => ThunkAction = () => (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  const currencyCode = selectCurrencyCode(state);
  const {
    keyboard: { unit, kind },
  } = state;

  const dispatchAmount = (payload: Record<string, any>) =>
    dispatch({
      payload,
      type: TOGGLE_KEYBOARD_UNIT,
    });

  if (kind === WITHDRAW_REQUEST_KEYBOARD_TYPE) return;

  if (unit === FIAT_UNIT) {
    dispatchAmount({
      label: SATOSHI_UNIT,
      unit: SATOSHI_UNIT,
      amount: ZERO,
    });
  }

  if (unit === SATOSHI_UNIT) {
    dispatchAmount({
      label: currencyCode,
      unit: FIAT_UNIT,
      amount: ZERO,
    });
  }
};

export const setKeyboardAmount: (arg0: string) => ThunkAction = (n) => (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  const {
    keyboard: { unit, amount: currentAmount },
  } = state;
  // MAXIMUM ALLOWED PAYMENT SIZES
  const LENGTH_SATOSHIS = 7; // 999,999 satoshis

  const LENGTH_FIAT = 8; // 9,999,999 fiat

  const getAmount = (value: string, amount: string) => {
    if (!amount)
      return {
        amount: ZERO_DOT,
      };

    const nIsDot = value === DOT;
    const hasPeriod = amount.indexOf(DOT) !== -1;
    const onlyHasZero = amount.length === 1 && amount[0] === ZERO;

    // Only allow one decimal point
    if (nIsDot && hasPeriod) {
      return {
        amount,
      };
    }

    // If the only item in the string is 0
    if (onlyHasZero) {
      if (nIsDot) {
        return {
          amount: ZERO_DOT,
        };
      }

      return {
        amount: value,
      };
    }

    // Only allow 2 numbers after period
    if (hasPeriod) {
      const valSplit = amount.split(DOT);
      const valAfterPeriod = valSplit && valSplit[1];

      if (valAfterPeriod.length < 2) {
        return {
          amount: amount + value,
        };
      }

      return {
        amount,
        shake: true,
      };
    }

    if (unit !== FIAT_UNIT && amount.length >= LENGTH_SATOSHIS && value !== DOT) {
      return {
        amount,
        shake: true,
      };
    }

    if (unit === FIAT_UNIT && amount.length >= LENGTH_FIAT && value !== DOT) {
      return {
        amount,
        shake: true,
      };
    }

    return {
      amount: amount + value,
    };
  };

  const amountDetails = getAmount(n, currentAmount);
  dispatch({
    type: SET_KEYBOARD_AMOUNT,
    payload: {
      amount: amountDetails?.amount,
    },
  });
  return amountDetails;
};

export const deleteKeyboardAmount: () => ThunkAction = () => (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  const {
    keyboard: { amount },
  } = state;
  const lastChar = amount[amount.length - 1];
  // Remove last character
  let newAmount;

  // If last character is . remove last two characters
  if (lastChar === DOT) {
    newAmount = amount.substring(0, amount.length - 2);

    // If two last 0. then remove and keep only zero
    if (amount.length === 2) {
      newAmount = ZERO;
    }
  } else {
    newAmount = amount.substring(0, amount.length - 1);
  }

  if (amount.length === 1) {
    newAmount = ZERO;
  }

  dispatch({
    type: DELETE_KEYBOARD_AMOUNT,
    payload: {
      amount: newAmount,
    },
  });
};
