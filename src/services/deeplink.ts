import { Linking } from 'react-native';
import dynamicLinks from '@react-native-firebase/dynamic-links';
import Intercom, { Space } from '@intercom/intercom-react-native';

// Utils
import { parseQRCode } from '../utils/parse-qr';
import { navigate } from '../router/navigation-service';
import { sendCustomFirebaseEvent } from './firebase-events';
import { setReferralParams, setSocialAuthParams } from '../utils/dynamic-links';
import { storeEmailConfirmationCode } from '../utils/email-verification';
import { removeTrailingSlash } from '../utils/lightning-address';
import { localGetToken } from '../utils/token';
import { toastError } from '../utils/toast';
import { zebe } from '../utils/zebe';
import { isString } from '../utils/type';
import { extractAuthParams } from '../utils/oauth';
import { setRewardsSdkData } from '../utils/rewards-sdk';
import { getQueryParams } from '../utils/url';

// Constants
import {
  BOLT11_TYPE,
  LNURL_PAY_TYPE,
  LNURL_WITHDRAW_TYPE,
  LNURL_LINK_TYPE,
  ZEBEDEE_QR_CODE_AUTH_TYPE,
  ZEBEDEE_QR_CODE_OAUTH2_TYPE,
  ZEBEDEE_VOUCHER_TYPE,
  LN_ADDRESS_TYPE,
  LIGHTNING_SCHEME,
  LNURL_SCHEME,
} from '../constants/invoices';
import {
  LNURL_PAY_ROUTE,
  LNURL_WITHDRAW_ROUTE,
  LNURL_LINK_ROUTE,
  PAYMENT_DETAILS_ROUTE,
  VOUCHERS_REDEEM_ROUTE,
  QR_OAUTH2_ROUTE,
  QR_AUTH_ROUTE,
  EARN_ROUTE,
  SUPPORT_MENU,
  POLL_ROUTE,
  BITLABS_CONTEST_ROUTE,
  AFFILIATE_ROUTE,
  BANXA_SUCCESS_ROUTE,
  WALLET_ROUTE,
  SURVEYS_ROUTE,
  REWARDS_SDK_ROUTE,
  GAMING_ROUTE,
  CASH_OUT_RADIAL_ROUTE,
} from '../constants/routes';
import { PARTNER_REFERRER } from '../constants/fcm-events';
import { QR_CODE_AUTH_URL } from '../constants/qr-auth';
import {
  ADJOE_DEEPLINK,
  BITLABS_DEEPLINK,
  DAILY_QUEST_DEEPLINK,
  DAILY_QUEST_DEEPLINK2,
  BITLABS_CONTEST_DEEPLINK,
  CONFIRM_EMAIL_DEEPLINK,
  INTERCOM_DEEPLINK,
  AFFILIATE_DEEPLINK,
  BANXA_SUCCESS_CHECKOUT_DEEPLINK,
  BANXA_ERROR_CHECKOUT_DEEPLINK,
  BANXA_CANCEL_CHECKOUT_DEEPLINK,
  EARN_DEEPLINK,
  SURVEYS_DEEPLINK,
  REWARDS_SDK_DEEPLINK,
  ONBOARDING_QUEST_DEEPLINK,
  REWARDS_SDK_LINK,
} from '../constants/deeplinking';
import { ZBD_GG_URL } from '../constants/settings';
import { OAUTH2_UNIVERSAL_LINK } from '../constants/oauth2';

// Services
import { newRelicLog } from './new-relic';

// Store
import { store } from '../store';

const ZBD_SCHEMA = 'zbd://';

export const handleLightningDeeplinks = async ({
  url,
  returnLink,
}: {
  url: string;
  returnLink?: string;
}): Promise<any> => {
  const parsedInvoice = await parseQRCode(removeTrailingSlash(url), () => {});

  if (parsedInvoice) {
    // Handle BOLT11 Invoice
    if (parsedInvoice.type === BOLT11_TYPE) {
      return navigate(PAYMENT_DETAILS_ROUTE, { ...parsedInvoice, returnLink });
    }

    // Handle LNURL Withdraw
    if (parsedInvoice.type === LNURL_WITHDRAW_TYPE) {
      return navigate(LNURL_WITHDRAW_ROUTE, { ...parsedInvoice });
    }

    if (parsedInvoice.type === LNURL_LINK_TYPE) {
      return navigate(LNURL_LINK_ROUTE, { ...parsedInvoice });
    }

    if (parsedInvoice.type === LN_ADDRESS_TYPE) {
      return navigate(CASH_OUT_RADIAL_ROUTE, {
        partner: {
          lnAddress: parsedInvoice.data.lnAddress,
          isCustom: true,
        },
      });
    }

    // Handle LNURL Pay
    if (parsedInvoice.type === LNURL_PAY_TYPE) {
      return navigate(LNURL_PAY_ROUTE, { ...parsedInvoice });
    }

    // Handle ZBD Voucher
    if (parsedInvoice.type === ZEBEDEE_VOUCHER_TYPE) {
      return navigate(VOUCHERS_REDEEM_ROUTE, { ...parsedInvoice });
    }
  }
};

const handleFirebaseLink = async (link: Record<string, any>, firstLaunch: string | null) => {
  try {
    const params = getQueryParams({ url: link?.url || '' });

    if (params?.partner && firstLaunch) {
      await setReferralParams(JSON.stringify(params));
      await sendCustomFirebaseEvent(PARTNER_REFERRER, params);
    }

    if (params?.hash && params.QRCodeZClient) {
      const parsedQRCode = await parseQRCode(
        `${QR_CODE_AUTH_URL}${params.hash}?QRCodeZClient=${params.QRCodeZClient}`,
        () => {}
      );

      if (parsedQRCode?.type === ZEBEDEE_QR_CODE_AUTH_TYPE) {
        const { account } = store.getState();
        const userId = account.data?.id;

        if (userId) {
          return navigate(QR_AUTH_ROUTE, { ...parsedQRCode.data, isBotBtn: true });
        }

        return setSocialAuthParams({ ...parsedQRCode.data });
      }
    }
  } catch (err) {
    console.log('There was an error when handling the Dynamic Link:', err);
  }
};

export const handleFirebaseInitialLink = async (firstLaunch: string | null) => {
  dynamicLinks()
    .getInitialLink()
    .then(async (link) => {
      try {
        await handleFirebaseLink(link, firstLaunch);
      } catch (err) {
        console.log('There was an error when handling the Dynamic Link:', err);
      }
    });
};

export const handleFirebaseOnLink = async () => {
  // @ts-ignore
  dynamicLinks().onLink(handleFirebaseLink);
};

export const handleNavigateToPolls = () => navigate(POLL_ROUTE);

export const linkHandler = async (param: string | { url: string }): Promise<any> => {
  const [, token] = await zebe(localGetToken());
  const url = typeof param === 'string' ? param : typeof param === 'object' && param !== null ? param.url : '';
  if (url && url !== '') {
    // authorized user handlers
    const queryParams = getQueryParams({ url });

    if (token) {
      const keys = url.split(':');

      if (keys[0] === 'zebedee' || keys[0] === 'zbd') {
        // Handle direct to zebedee:lightning:lnbc..
        if (
          url.includes('zebedee:lightning:') ||
          url.includes('zebedee:lnurll:') ||
          url.includes('zbd:lightning:') ||
          url.includes('zbd:lnurll:')
        ) {
          return handleLightningDeeplinks({ url: keys.slice(1).join(':') });
        }

        if (url.includes('zebedee://lightning:') || url.includes('zbd://lightning:')) {
          return handleLightningDeeplinks({ url: `lightning:${keys[2]}` });
        }

        if (url.includes('zebedee://')) {
          const lightningUrl = `lightning:${url.slice(10)}`;
          return handleLightningDeeplinks({ url: lightningUrl });
        }
      }

      if (
        keys[0]?.toLowerCase() === LIGHTNING_SCHEME ||
        keys[0].includes(LNURL_SCHEME) ||
        (keys[0] === 'zbd' && keys.length === 2 && !url.includes('zbd://')) ||
        (keys[0] === 'zebedee' && keys.length === 2)
      ) {
        return handleLightningDeeplinks({ url });
      }

      if (keys[0].includes('zebedee.oauth2')) {
        const parsedQRCode = await parseQRCode(`${QR_CODE_AUTH_URL}${url.split('://')?.[1]}`, () => {});
        if (parsedQRCode?.type === ZEBEDEE_QR_CODE_OAUTH2_TYPE) {
          setTimeout(() => {
            return navigate(QR_OAUTH2_ROUTE, { ...parsedQRCode.data });
          }, 500);
        }
      }

      if (url.includes(OAUTH2_UNIVERSAL_LINK)) {
        const params = extractAuthParams({ rawUrl: url });
        if (params?.oauth2Code) {
          setTimeout(() => {
            return navigate(QR_OAUTH2_ROUTE, { ...params });
          }, 500);
        }
        return;
      }

      if (keys[0].includes('zebedee.auth')) {
        const parsedQRCode = await parseQRCode(`${QR_CODE_AUTH_URL}${url.split('://')?.[1]}`, () => {});
        if (parsedQRCode?.type === ZEBEDEE_QR_CODE_AUTH_TYPE) {
          setTimeout(() => {
            return navigate(QR_AUTH_ROUTE, { ...parsedQRCode.data });
          }, 500);
        }
      }
    }
    if (!token) {
      // considering there is no token / user is not authenticated,
      // we should just trigger the toast error
      if (url.includes('zebedee.oauth2') || url.startsWith(OAUTH2_UNIVERSAL_LINK)) {
        return toastError('Please log in or create a ZBD account, then try again.');
      }
    }

    // Handling universal links
    if (url.startsWith(ZBD_GG_URL)) {
      const path = url.split(ZBD_GG_URL)[1];
      if (path.startsWith('/z/app/pay')) {
        if (!token) return toastError('Please log in or create an account, then try again.');
        return handleLightningDeeplinks({ url: queryParams.invoice, returnLink: queryParams.returnLink });
      }
    }

    if (
      url.includes(REWARDS_SDK_DEEPLINK) ||
      (queryParams.deep_link_value === REWARDS_SDK_LINK && (queryParams.appId || queryParams.deep_link_sub2))
    ) {
      // Example
      // https://zbd.gg/z/app/rewards-sdk?gameName=Idle%20Mine&gameIcon=https://cdn.zbd.gg/ugc-uploads/eec03d91-1732192196043.png&returnLink=https://google.com

      const { gameId, rewardsUserId, gameName, gameIcon, returnLink, appId, deep_link_sub1, deep_link_sub2 } =
        queryParams;
      newRelicLog({
        message: 'SDK DeepLink [dp service]',
        eventName: 'app_deeplink_rewards_sdk',
        location: 'deeplink_service',
        ...(queryParams || {}),
      });
      if (!appId && !deep_link_sub2) return;
      if (token) {
        return navigate(REWARDS_SDK_ROUTE, {
          gameId: gameId || null,
          rewardsUserId: rewardsUserId || deep_link_sub1 || null,
          gameName: gameName || null,
          gameIcon: gameIcon || null,
          returnLink: returnLink || null,
          appId: appId || deep_link_sub2 || null,
        });
      }
      // If the user is not authenticated, then we gotta store
      // the appId for when the user goes through the onboarding
      setRewardsSdkData({
        appId: ((appId || deep_link_sub2) as string) || '',
        rewardsUserId: rewardsUserId || deep_link_sub1 || '',
      });
    }

    if (url.includes(ZBD_SCHEMA)) {
      // preventing issues from old runtimes
      const { host } = new URL(url.replace(ZBD_SCHEMA, 'http://'));
      switch (host) {
        case CONFIRM_EMAIL_DEEPLINK: {
          isString(queryParams?.code) && storeEmailConfirmationCode(queryParams.code);
          break;
        }

        case BANXA_SUCCESS_CHECKOUT_DEEPLINK: {
          navigate(BANXA_SUCCESS_ROUTE);
          break;
        }

        case BANXA_CANCEL_CHECKOUT_DEEPLINK:
        case BANXA_ERROR_CHECKOUT_DEEPLINK: {
          navigate(WALLET_ROUTE);
          toastError('Failed to complete Bitcoin purchase.');
          break;
        }

        case INTERCOM_DEEPLINK: {
          try {
            Intercom.presentSpace(Space.messages);
          } catch {
            navigate(SUPPORT_MENU);
          }
          break;
        }

        case SURVEYS_DEEPLINK: {
          navigate(SURVEYS_ROUTE);
          break;
        }

        case EARN_DEEPLINK: {
          navigate(EARN_ROUTE);
          break;
        }

        case ADJOE_DEEPLINK: {
          navigate(EARN_ROUTE, { deeplink: ADJOE_DEEPLINK });
          break;
        }

        case BITLABS_DEEPLINK: {
          navigate(EARN_ROUTE, { deeplink: BITLABS_DEEPLINK });
          break;
        }

        case DAILY_QUEST_DEEPLINK:
        case DAILY_QUEST_DEEPLINK2: {
          navigate(EARN_ROUTE, { deeplink: DAILY_QUEST_DEEPLINK });
          break;
        }

        case AFFILIATE_DEEPLINK: {
          navigate(AFFILIATE_ROUTE);
          break;
        }

        case ONBOARDING_QUEST_DEEPLINK: {
          navigate(GAMING_ROUTE);
          break;
        }

        case BITLABS_CONTEST_DEEPLINK: {
          navigate(BITLABS_CONTEST_ROUTE, { deeplink: BITLABS_CONTEST_DEEPLINK });
          break;
        }

        default:
          break;
      }
    }
  }
};

export const deepLink = (): any => Linking.getInitialURL().then((url) => linkHandler(url));

export const deepLinkListener = (): any =>
  Linking.addEventListener('url', (event: { url: string }) => linkHandler(event.url));
