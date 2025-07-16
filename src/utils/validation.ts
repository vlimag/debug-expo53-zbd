import { PASSWORD_REGEX, EMAIL_REGEX, LINK_REGEX } from '../constants/regex';

const psl = require('psl');

/**
 * isValidRequired: checks if string is present
 * @param val string to be validated
 * @return {boolean} is required
 */
export const isValidRequired = (val: string) => val.trim() !== '' && val !== null && val !== undefined;

/**
 * isEmail: checks if string is a valid email
 * @param email string to be validated
 * @return {boolean} is valid email or not
 */
export const isValidEmail = (email: string) => EMAIL_REGEX.test(email.trim());

/**
 * isValidPassword: checks if string is a valid password
 * at least one uppercase letter, one lowercase letter, one number, and greater than 8 characters
 * @param password string to be validated
 * @return {boolean} is valid password or not
 */
export const isValidPassword = (password: string) => PASSWORD_REGEX.test(password.trim());

export const isValidDomain = (link: string) => {
  const matchArray = Array.from(link.matchAll(LINK_REGEX));

  if (matchArray.length > 0 && matchArray[0].length > 1) {
    const domain = matchArray[0][4];
    if (domain) return psl.isValid(domain);
  }

  return false;
};
