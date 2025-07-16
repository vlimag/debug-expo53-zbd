import { BOOLEAN_TYPE, NUMBER_TYPE, STRING_TYPE } from '../constants/types';

export const isString = (value: any): value is string => {
  return typeof value === STRING_TYPE; // eslint-disable-line valid-typeof
};

export const isBoolean = (value: any): value is boolean => {
  return typeof value === BOOLEAN_TYPE; // eslint-disable-line valid-typeof
};

export const isNumber = (value: any): value is number => {
  return typeof value === NUMBER_TYPE && !Number.isNaN(value); // eslint-disable-line valid-typeof
};
