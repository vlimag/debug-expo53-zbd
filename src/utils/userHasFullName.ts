import { DEFAULT_USER_FULL_NAME } from '../constants/user';

/**
 * We currently set the user full name to "Mobile Wallet" on signup
 * so we have to check whether we actually have their full name.
 */
export const userHasFullName = (name?: string) => name && name.toLowerCase() !== DEFAULT_USER_FULL_NAME.toLowerCase();
