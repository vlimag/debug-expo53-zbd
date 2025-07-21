/**
 * Learn more about createBottomTabNavigator:
 * https://reactnavigation.org/docs/bottom-tab-navigator
 */
import { useSelector } from 'react-redux';
import { Platform } from 'react-native';
import React, { useEffect, useCallback, useState, memo } from 'react';
import analytics from '@react-native-firebase/analytics';
import { useNavigationState } from '@react-navigation/native';
import { NativeStackNavigationOptions, createNativeStackNavigator } from '@react-navigation/native-stack';

// Components / Screens
import * as containers from '../containers';
import * as screens from '../screens';
import { SuccessActionContainer } from '../containers/success-action';
import { BottomTabNavigator } from './bottom-tab-navigator';

// Utils
import { getRouteName } from '../utils/notification';

// Selectors
import { selectAccountUserId, selectEmailVerified } from '../selectors/account';

// Constants
import {
  SUCCESS_TYPE_BOLT11_PAYMENT,
  SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN,
  SUCCESS_TYPE_CREATE_VOUCHER,
  SUCCESS_TYPE_LNURL_PAY,
  SUCCESS_TYPE_LNURL_WITHDRAW,
  SUCCESS_TYPE_PEER_PAYMENT_REQUEST,
  SUCCESS_TYPE_PEER_PAYMENT_SEND,
  SUCCESS_TYPE_QR_AUTH_LOGIN,
  SUCCESS_TYPE_QR_OAUTH2_LOGIN,
  SUCCESS_TYPE_RECEIVED_PAYMENT,
  SUCCESS_TYPE_REDEEM_VOUCHER,
  SUCCESS_TYPE_TOP_UP_BITSTAMP,
  SUCCESS_TYPE_TWO_AUTH,
} from '../constants/success-action';
import * as routes from '../constants/routes';
import { PLATFORM_ANDROID } from '../constants/platform';

// Actions
import { setRouteName } from '../actions/events';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const MainStack = createNativeStackNavigator();
// TODO: Figure a better solution for animations on screens (issue on blur component)
const customOptions: NativeStackNavigationOptions =
  Platform.OS === PLATFORM_ANDROID
    ? {
        animation: 'none',
      }
    : {};

export const RootNavigator = memo(() => {
  const userId = useSelector(selectAccountUserId);
  const navigationState = (() => {
    try {
      return useNavigationState((state) => state);
    } catch (error) {
      console.warn('Navigation state not available:', error);
      return null;
    }
  })();
  const isEmailVerified = useSelector(selectEmailVerified);
  const [hideVerifyEmail, setHideVerifyEmail] = useState(isEmailVerified);
  const dispatch = useAppDispatch();

  const handleAnalytics = useCallback(
    async (state) => {
      if (!state) {
        console.warn('Navigation state is null, skipping analytics');
        return;
      }
      const screenName = getRouteName(state);
      dispatch(setRouteName(screenName));
      !__DEV__ &&
        (await analytics().logScreenView({
          screen_name: screenName === routes.EARN_ROUTE ? routes.HOME_ROUTE : screenName,
          screen_class: screenName === routes.EARN_ROUTE ? routes.HOME_ROUTE : screenName,
        }));
    },
    [navigationState]
  );
  // cannot put this inside BottomTabNavigator because we can't navigate from it as the Navigator will not have mounted yet

  useEffect(() => {
    handleAnalytics(navigationState);
  }, [navigationState, handleAnalytics]);

  useEffect(() => {
    // preventing screen from blinking
    if (isEmailVerified) setTimeout(() => setHideVerifyEmail(true), 400);
    if (!isEmailVerified) setHideVerifyEmail(false);
  }, [isEmailVerified]);
  return (
    <MainStack.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      {!userId ? (
        <>
          <MainStack.Screen
            options={{
              animation: 'none',
            }}
            name={routes.AUTH_HOME_ROUTE}
            component={screens.AuthHomeScreen}
          />
          <MainStack.Screen name={routes.LOGIN_ROUTE} component={screens.LoginScreen} />
          <MainStack.Screen name={routes.SIGNUP_FORM_ROUTE} component={screens.SignUpForm} />
          <MainStack.Screen name={routes.FORGOT_PASSWORD_ROUTE} component={screens.ForgotPasswordScreen} />
          <MainStack.Screen name={routes.TWO_FACTOR_LOGIN_ROUTE} component={containers.TwoFactorLoginContainer} />
          <MainStack.Screen name={routes.RESET_SUCCESS_ROUTE} component={screens.ResetSuccessScreen} />
          <MainStack.Screen name={routes.OAUTH_ISSUE_ROUTE} component={screens.OauthIssueScreen} />
          <MainStack.Screen name={routes.LOGIN_FAIL_ROUTE} component={screens.LoginFailScreen} />
          <MainStack.Screen options={customOptions} name={routes.WEB_VIEW_ROUTE} component={screens.WebViewScreen} />
          <MainStack.Screen options={customOptions} name={routes.SUPPORT_MENU} component={screens.SupportMenuScreen} />
          <MainStack.Screen name={routes.ACCOUNT_SUSPENDED_ROUTE} component={screens.AccountSuspendedScreen} />
          <MainStack.Screen name={routes.BAD_CONNECTION_ROUTE} component={screens.BadConnectionScreen} />
          <MainStack.Screen
            name={routes.NETWORK_ISSUES_ROUTE}
            component={screens.NetworkIssuesScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.FORBIDDEN_ACCESS_ROUTE}
            component={screens.AccountSuspendedScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen name={routes.APPLICATION_INFO_ROUTE} component={screens.ApplicationInfoScreen} />
          <MainStack.Screen
            name={routes.FORBIDDEN_REGION_ROUTE}
            component={screens.ForbiddenRegionScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.TERMS_AND_CONDITIONS_ROUTE}
            component={screens.TermsAndConditionsScreen}
            options={{ gestureEnabled: false }}
          />
        </>
      ) : (
        <>
          {!hideVerifyEmail && (
            <MainStack.Screen
              name={routes.VERIFY_EMAIL_ROUTE}
              component={screens.VerifyEmail}
              options={{
                headerShown: false,
                animation: 'none',
                gestureEnabled: false,
              }}
            />
          )}

          <MainStack.Screen
            name={routes.HOME_ROUTE}
            component={BottomTabNavigator}
            options={{
              gestureEnabled: false,
              headerShown: false,
              animation: 'none',
            }}
          />
          <MainStack.Screen
            name={routes.NETWORK_ISSUES_ROUTE}
            component={screens.NetworkIssuesScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.FORBIDDEN_REGION_ROUTE}
            component={screens.ForbiddenRegionScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.EU_TERMS_AND_CONDITIONS_ROUTE}
            component={screens.AuthTermsAndConditionsScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.EU_WELCOME_CAROUSEL_ROUTE}
            component={screens.EuWelcomeCarouselScreen}
            options={{ gestureEnabled: false }}
          />
          <MainStack.Screen
            name={routes.AFFILIATE_ROUTE}
            component={screens.AffiliateScreen}
            options={{
              headerShown: false,
            }}
          />
          <MainStack.Screen
            options={{ ...customOptions, gestureEnabled: false }}
            name={routes.FORBIDDEN_ACCESS_ROUTE}
            component={screens.ForbiddenAccessScreen}
          />
          <MainStack.Screen options={customOptions} name={routes.CAMERA_ROUTE} component={screens.Camera} />
          <MainStack.Screen
            options={customOptions}
            name={routes.PAYMENTS_ROUTE}
            component={containers.PaymentsContainer}
          />
          <MainStack.Screen
            options={{
              gestureEnabled: false,
            }}
            name={routes.SIGNUP_FORM_SIGNED_ROUTE}
            component={screens.SignUpForm}
          />

          <MainStack.Screen options={customOptions} name={routes.WEB_VIEW_ROUTE} component={screens.WebViewScreen} />
          <MainStack.Screen name={routes.PASS_KYC_ROUTE} component={screens.PassKycScreen} />
          <MainStack.Screen name={routes.STATEMENTS_ROUTE} component={screens.StatementsScreen} />
          <MainStack.Screen
            options={customOptions}
            name={routes.CONNECTED_APPS_ROUTE}
            component={screens.ConnectedAppsScreen}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.CONNECTED_APP_DETAILS_ROUTE}
            component={screens.ConnectedAppDetailsScreen}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.BITSTAMP_ACCOUNTS_ROUTE}
            component={containers.BitstampAccountsContainer}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.BITSTAMP_TOPUP_ROUTE}
            component={containers.BitstampTopUpContainer}
          />
          <MainStack.Screen
            name={routes.BITSTAMP_TOP_UP_CONFIRM_ROUTE}
            component={containers.BitstampTopupConfirmContainer}
          />
          <MainStack.Screen name={routes.BITSTAMP_TOP_UP_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_TOP_UP_BITSTAMP} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.PEER_PAYMENT_REQUEST_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_PEER_PAYMENT_REQUEST} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.PEER_PAYMENT_SEND_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_PEER_PAYMENT_SEND} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.BOTS_BTN_AUTH_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN} />}
          </MainStack.Screen>
          <MainStack.Screen options={customOptions} name={routes.VOUCHERS_ROUTE} component={screens.VouchersScreen} />
          <MainStack.Screen name={routes.VOUCHERS_CREATE_ROUTE} component={containers.CreateVoucherContainer} />
          <MainStack.Screen name={routes.VOUCHERS_REDEEM_ROUTE} component={screens.RedeemVoucherScreen} />
          <MainStack.Screen name={routes.VOUCHERS_REDEEM_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_REDEEM_VOUCHER} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.VOUCHERS_CREATE_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_CREATE_VOUCHER} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.VOUCHER_DETAILS_ROUTE} component={containers.VoucherDetailsContainer} />
          <MainStack.Screen name={routes.TWO_FACTOR_AUTH_ROUTE} component={containers.TwoFactorAuthContainer} />
          <MainStack.Screen
            name={routes.TWO_FACTOR_AUTH_VERIFY_ROUTE}
            component={containers.TwoFactorAuthVerifyContainer}
          />
          <MainStack.Screen name={routes.TWO_FACTOR_AUTH_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_TWO_AUTH} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.LNURL_WITHDRAW_ROUTE} component={containers.LNURLWithdrawContainer} />
          <MainStack.Screen name={routes.LNURL_LINK_ROUTE} component={screens.LinkLNAddressScreen} />
          <MainStack.Screen name={routes.LNURL_WITHDRAW_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_LNURL_WITHDRAW} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.LNURL_PAY_ROUTE} component={containers.LNURLPayContainer} />
          <MainStack.Screen name={routes.LNURL_PAY_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_LNURL_PAY} />}
          </MainStack.Screen>
          <MainStack.Screen
            name={routes.TRANSACTION_DETAILS_ROUTE}
            component={containers.TransactionDetailsContainer}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.CHOOSE_AMOUNT_ROUTE}
            component={screens.ChooseAmountScreen}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.LEGAL_DISCLOSURE_ROUTE}
            component={screens.LegalDisclosureScreen}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.PAY_REQUEST_ROUTE}
            component={containers.PayRequestContainer}
          />
          <MainStack.Screen name={routes.CREATE_INVOICE_SUCCESS_ROUTE} component={screens.InvoiceQRScreen} />
          <MainStack.Screen name={routes.PAYMENT_DETAILS_ROUTE} component={containers.PaymentDetailsContainer} />
          <MainStack.Screen name={routes.PAYMENT_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_BOLT11_PAYMENT} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.PAYMENT_RECEIVED_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_RECEIVED_PAYMENT} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.PEER_PAYMENT_ROUTE} component={containers.PeerPaymentScreenContainer} />
          <MainStack.Screen name={routes.USER_DETAILS_ROUTE} component={containers.UserDetailsContainer} />
          <MainStack.Screen name={routes.CASH_OUT_RADIAL_ROUTE} component={screens.RadialSliderScreen} />
          <MainStack.Screen name={routes.PREVIEW_CASHOUT_ROUTE} component={screens.PreviewCashoutScreen} />
          <MainStack.Screen name={routes.CURRENT_WALLET_LIMITS} component={screens.CurrentLimitsScreen} />
          <MainStack.Screen name={routes.QR_AUTH_ROUTE} component={screens.QRAuthScreen} />
          <MainStack.Screen name={routes.QR_OAUTH2_ROUTE} component={screens.QROAuth2Screen} />
          <MainStack.Screen name={routes.QR_AUTH_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_QR_AUTH_LOGIN} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.QR_OAUTH2_SUCCESS_ROUTE}>
            {(props) => <SuccessActionContainer {...props} type={SUCCESS_TYPE_QR_OAUTH2_LOGIN} />}
          </MainStack.Screen>
          <MainStack.Screen name={routes.TWO_FACTOR_DISABLE_ROUTE} component={containers.TwoFactorDisableContainer} />
          <MainStack.Screen name={routes.SENDING_REPORT_ROUTE} component={screens.SendingReportScreen} />
          <MainStack.Screen name={routes.BITNOB_DENIED_ROUTE} component={screens.BitnobDenied} />
          {/* Deposits */}
          <MainStack.Screen name={routes.CASH_APP_SUMMARY_ROUTE} component={screens.CashAppDeposit} />
          <MainStack.Screen name={routes.BINANCE_SUMMARY_ROUTE} component={screens.BinanceDeposit} />
          <MainStack.Screen name={routes.BUY_BITCOIN_BANXA} component={screens.BuyBitcoinBanxa} />
          <MainStack.Screen name={routes.BANXA_CHECKOUT_ROUTE} component={screens.BuyBitcoinBanxaCheckout} />
          <MainStack.Screen name={routes.BANXA_SUCCESS_ROUTE} component={screens.BuyBitcoinBanxaSuccess} />
          <MainStack.Screen name={routes.LN_DEPOSIT_ROUTE} component={screens.LnDeposit} />
          <MainStack.Screen name={routes.LN_ADDRESS_DEPOSIT_ROUTE} component={screens.LnAddressDeposit} />
          <MainStack.Screen name={routes.CASH_APP_GUIDE_ROUTE} component={screens.ThirdPartyCashoutGuide} />
          <MainStack.Screen name={routes.CASHOUT_TO_CASHAPP_ROUTE} component={screens.CashOutToCashApp} />
          <MainStack.Screen name={routes.ABOUT_LIGHTNING_ADDRESS_ROUTE} component={screens.AboutLightningAddress} />
          <MainStack.Screen name={routes.BITLABS_ROUTE} component={screens.BitlabsScreen} />
          <MainStack.Screen name={routes.BITLABS_CONTEST_ROUTE} component={screens.BitlabsContestScreen} />
          <MainStack.Screen name={routes.POLL_ROUTE} component={screens.PollScreen} />
          {/* Wallet */}
          <MainStack.Screen name={routes.WITHDRAW_ROUTE} component={screens.WithdrawScreen} />
          {/* Settings */}
          <MainStack.Screen options={customOptions} name={routes.SUPPORT_MENU} component={screens.SupportMenuScreen} />
          <MainStack.Screen
            options={customOptions}
            name={routes.PERSONAL_SETTINGS_ROUTE}
            component={screens.PersonalSettingsScreen}
          />
          <MainStack.Screen
            options={customOptions}
            name={routes.MORE_SETTINGS_ROUTE}
            component={screens.MoreSettingsScreen}
          />
          <MainStack.Screen options={customOptions} name={routes.SIMPLE_MENU} component={screens.SimpleMenuScreen} />
          <MainStack.Screen name={routes.GEOLIST_ROUTE} component={screens.GeoListScreen} />
          <MainStack.Screen name={routes.SECURITY_SETTINGS_ROUTE} component={screens.SecuritySettingsScreen} />
          <MainStack.Screen name={routes.APPLICATION_INFO_ROUTE} component={screens.ApplicationInfoScreen} />
          <MainStack.Screen name={routes.LINK_LIGHTNING_ADDR_ROUTE} component={screens.LinkLightningAddressScreen} />
          <MainStack.Screen name={routes.LINKING_PARTNER_ROUTE} component={screens.LinkingAccountScreen} />
          <MainStack.Screen name={routes.LIGHTNING_LINKING_ROUTE} component={screens.AccountLinkingVUScreen} />
          <MainStack.Screen name={routes.SUPPORT_ROUTE} component={screens.SupportScreen} />
          <MainStack.Screen name={routes.LOCATION_SETTINGS_ROUTE} component={screens.LocationSettings} />
          <MainStack.Screen name={routes.CHANGE_GAMERTAG} component={screens.ChangeGamertagScreen} />
          <MainStack.Screen name={routes.ZBD_GG_SETTINGS_ROUTE} component={screens.ZBDGGScreen} />
          <MainStack.Screen options={customOptions} name={routes.ACTIVITY_ROUTE} component={screens.ActivityScreen} />
          <MainStack.Screen
            options={customOptions}
            name={routes.OFFERS_ACTIVITY_ROUTE}
            component={screens.OffersActivityScreen}
          />

          {/* Earn */}
          <MainStack.Screen name={routes.ADGATE_OFFER_ROUTE} component={screens.AdgateOfferScreen} />
          <MainStack.Screen name={routes.ADGATE_WEBVIEW_ROUTE} component={screens.AdgateWebviewScreen} />
          <MainStack.Screen name={routes.ADGATE_OFFERS_ROUTE} component={screens.AdgateOffersScreen} />
          <MainStack.Screen name={routes.MYCHIPS_ROUTE} component={screens.MyChipsScreen} />
          <MainStack.Screen
            name={routes.ONBOARDING_QUEST_DETAIS_ROUTE}
            component={screens.OnboardingQuestDetailsScreen}
          />
          <MainStack.Screen
            name={routes.BUY_BITCOIN_ROUTE}
            component={screens.BuyBitcoinScreen}
            options={{
              headerShown: false,
            }}
          />
          <MainStack.Screen
            name={routes.CASHOUT_ROUTE}
            component={screens.CashOutScreen}
            options={{
              headerShown: false,
            }}
          />
          <MainStack.Screen
            name={routes.SURVEYS_ROUTE}
            component={screens.SurveysScreen}
            options={{
              headerShown: false,
            }}
          />
          <MainStack.Screen
            name={routes.SATS_CONVERTER_ROUTE}
            component={screens.SatsConverterScreen}
            options={{
              headerShown: false,
            }}
          />

          {/* Rewards SDK */}
          <MainStack.Screen name={routes.REWARDS_SDK_ROUTE} component={screens.RewardsSdkScreen} />
          {/* End rewards SDK */}

          {/* Quests */}
          <MainStack.Screen name={routes.QUESTS_TAB_ROUTE} component={screens.QuestsTab} />
          <MainStack.Screen name={routes.QUESTS_ROUTE} component={screens.QuestsScreen} />
          <MainStack.Screen name={routes.QUEST_DETAILS_ROUTE} component={screens.QuestsDetailsScreen} />
          <MainStack.Screen name={routes.PROFILE_ROUTE} component={screens.ProfileScreen} />
          {/* End Quests */}
        </>
      )}
    </MainStack.Navigator>
  );
});
