import * as Yup from 'yup';
import { PASSWORD_REGEX } from './regex';

export const CREATE_VOUCHER_SCHEMA: Record<string, any> = Yup.object().shape({
  amount: Yup.string()
    .test({
      message: 'Needs to be greater than 0',
      test: (value) => {
        return Number(String(value).split(',').join('')) > 0;
      },
    })
    .required(),
  description: Yup.string(),
});

export const TWO_FACTOR_VALIDATE_SCHEMA: Record<string, any> = Yup.object().shape({
  inputValue: Yup.string().length(6, 'Token needs to be exactly 6 numbers.').required('Token is required.'),
});

export const BACKUP_CODE_VALIDATE_SCHEMA: Record<string, any> = Yup.object().shape({
  inputValue: Yup.string()
    .length(10, 'Backup Code needs to be exactly 10 characters.')
    .required('Backup Code is required.'),
});

export const TWO_FACTOR_AUTH_SCHEMA: Record<string, any> = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email is required'),
  password: Yup.string()
    .matches(
      PASSWORD_REGEX,
      'Should include 1 uppercase letter, 1 lowercase letter, 1 number, and greater than 8 characters'
    )
    .required('Password is required'),
});

export const SIGNUP_SCHEMA: Record<string, any> = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email address is required'),
  password: Yup.string()
    .matches(
      PASSWORD_REGEX,
      'Should include 1 uppercase letter, 1 lowercase letter, 1 number, and greater than 8 characters'
    )
    .required('Password is required'),
  confirmPassword: Yup.string()
    .required('Password confirmation is required')
    .oneOf([Yup.ref('password'), null], 'Passwords must match'),
  code: Yup.string(),
});

export const LOGIN_SCHEMA: Record<string, any> = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email address is required'),
  password: Yup.string().required('Password is required'),
  code: Yup.string(),
});

export const TWO_FACTOR_LOGIN_SCHEMA: Record<string, any> = Yup.object().shape({
  token: Yup.string().max(6).min(6).required(),
});

export const FORGOT_PASSWORD_SCHEMA: Record<string, any> = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email address is required'),
});

export const CHANGE_PASSWORD_SCHEMA: Record<string, any> = Yup.object().shape({
  newPassword: Yup.string()
    .matches(
      PASSWORD_REGEX,
      'Should include 1 uppercase letter, 1 lowercase letter, 1 number, and greater than 8 characters'
    )
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords need to be the same')
    .required('New password confirmation is required'),
});
