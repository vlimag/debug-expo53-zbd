import { createSelector } from 'reselect';

// Constants
import { WALLET_STATE } from '../constants/compliance';

// Selectors
import { selectWalletStatus } from './wallet';

export const selectAccount = (state) => state.account;

export const selectAccountUserId = createSelector(selectAccount, (account) => account.data.id);

export const selectUserLNAddress = createSelector(selectAccount, (account) => `${account.data.username}@zbd.gg`);

export const selectUsernameCompliant = createSelector([selectAccount, selectWalletStatus], (account, walletStatus) =>
  walletStatus === WALLET_STATE.ACTIVE ? `${account.data.username}@zbd.gg` : account.data.username
);

export const selectAccountCreatedAt = createSelector(selectAccount, (account) => account.data.createdAt);

export const selectAccountUpdatedAt = createSelector(selectAccount, (account) => account.data.updatedAt);

export const selectAccountOauthType = createSelector(selectAccount, (account) => account.data.oauthType);

export const selectAccountWalletId = createSelector(selectAccount, (account) => account.data.userWalletId);

export const selectAccountUsername = createSelector(selectAccount, (account) => account.data.username);

export const selectEmailVerified = createSelector(selectAccount, (a) => a.data.isEmailVerified);

export const select2faEnabled = createSelector(selectAccount, (a) => a.data.is2faEnabled);

export const selectIdVerified = createSelector(selectAccount, (a) => a.data.isIdVerified);

export const selectUser = createSelector(selectAccount, (a) => a.data);

export const selectUserType = createSelector(selectAccount, (a) => a.data.userType);

export const selectUserFullname = createSelector(selectAccount, (a) => a.data.name);

export const selectIsLoggingIn = createSelector(selectAccount, (a) => a.isLoggingIn);

export const selectUserEmail = createSelector(selectAccount, (a) => a.data.email);

export const selectOauthType = createSelector(selectAccount, (a) => a.data.oauthType);

export const selectProfileImgSrc = createSelector(selectAccount, (a) => {
  if (a.data.image)
    return {
      uri: a.data.image as string,
    };
});

export const selectUserLnUrl = createSelector(selectAccount, (a) => a.data.publicStaticCharge);
export const selectZbdgg = (state) => state.zbdgg;

export const selectAuthError = createSelector(selectAccount, (a) => a.authError);

export const selectOutstandingDisclosures = createSelector(selectAccount, (a) => a.data.disclosures?.outstanding || []);

export const selectAccountJurisdictionId = createSelector(
  selectAccount,
  (account) => account.data?.jurisdiction?.id || null
);
