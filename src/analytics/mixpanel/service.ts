import { Mixpanel } from 'mixpanel-react-native';
import Intercom from '@intercom/intercom-react-native';
import appsFlyer from 'react-native-appsflyer';
import { AppEventsLogger } from 'react-native-fbsdk-next';

// @ts-ignore
import { DEBUG_ZBD_ANALYTICS_EVENTS } from '@env';

// Constants
import { CONFIG_ENV, isProdApp } from '../../config/env';
import { CLEANED_EVENTS, EventProviders } from '../../constants/analytics';

// Services
import CacheService from '../../services/cache';
import { sendCustomFirebaseEvent } from '../../services/firebase-events';

// Utils
import { getVisitorData } from '../../utils/get-visitor-data';
import { newRelicLog } from '../../services/new-relic';

// A mapping from mixapnel reserved properties to our profile properties
// The keys of following object are reserved properties in Mixpanel
const reservedProfilePropsMapping = {
  $distinct_id: 'id',
  $created: 'createdAt',
};
// We don't need all the properties of user profile to be saved in MIxpanel
// The following is a list of required properties to be saved
const requiredProfileProps = [];

export const aliasDistinctId = 'zbd_user_id';

// Convert the user profile used in our app into the mixpanel profile
function userProfileToMixpanelProfile(value) {
  const result = {};
  // Fill required fields
  requiredProfileProps.forEach((prop) => {
    result[prop] = value[prop];
  });
  // Fill reserved fields
  Object.keys(reservedProfilePropsMapping).forEach((reservedProp) => {
    const originProp = reservedProfilePropsMapping[reservedProp];
    result[reservedProp] = originProp ? value[originProp] : null;
  });
  return result;
}

let mixpanel: Mixpanel | null = null;

export async function initInstance() {
  if (mixpanel) {
    return false;
  }

  mixpanel = new Mixpanel(CONFIG_ENV.MIXPANEL_TOKEN, true);
  await mixpanel.init?.();
}
export function getMixpanel() {
  if (!mixpanel) {
    initInstance();
  }

  return mixpanel;
}
export async function alias(userId: string) {
  const distinctId = await getMixpanel().getDistinctId();
  getMixpanel().alias(userId, distinctId);
}
export async function identify(userId: string) {
  await getMixpanel().identify(userId);
}
export async function registerSuperProp(prop: string, value: string) {
  await getMixpanel().registerSuperProperties({
    [prop]: value,
  });
}
export async function unregisterSuperProp(prop: string) {
  await getMixpanel().unregisterSuperProperty(prop);
}
export async function setProfile(profile: Record<string, any>) {
  await getMixpanel().getPeople().set(userProfileToMixpanelProfile(profile));
}
export async function reset() {
  getMixpanel().reset();
}
export async function setProfileProps(profile: Record<string, any>) {
  const mixpanelAux = await getMixpanel();
  await Promise.all(
    Object.keys(profile).map(async (userProp) => {
      await mixpanelAux.getPeople().set(userProp, profile[userProp]);
    })
  );
}
export function identifyProfile(profile: Record<string, any>) {
  identify(profile.id);
  setProfile(profile);
}
export function trackEvent(eventName: string, eventProps: Record<string, any>) {
  getMixpanel().track?.(eventName, eventProps);
}

type EventPropsWithTargets<T> = T & {
  analyticsTargets?: string[];
  [key: string]: any;
};

type ExtendedEventProps<T> = EventPropsWithTargets<T> & {
  zbd_user_id?: string;
  visitorId?: string;
};

const handleDevEventLog = (eventName: string, analyticsTargets: string[]) => {
  console.log(
    `Triggering ${eventName} event to: [${
      analyticsTargets?.length
        ? analyticsTargets.map((target, index) => `${index !== 0 ? ' ' : ''}${target}`)
        : EventProviders.MixPanel
    }]`
  );
};

// Todo: Set proper types to dont need to cast
export function createEventEmitter<EventProps>(eventName: string) {
  return async (props?: EventPropsWithTargets<EventProps>) => {
    const { analyticsTargets, ...eventProps } = props || {};
    const { visitorId } = await getVisitorData();
    const userId = CacheService.getUserId();
    if (!CLEANED_EVENTS.includes(eventName)) {
      const extendedEventProps = eventProps as ExtendedEventProps<EventProps>;
      if (!extendedEventProps.zbd_user_id) (eventProps as ExtendedEventProps<EventProps>).zbd_user_id = userId;
      if (!extendedEventProps.visitorId) (eventProps as ExtendedEventProps<EventProps>).visitorId = visitorId;
    }

    DEBUG_ZBD_ANALYTICS_EVENTS && handleDevEventLog(eventName, analyticsTargets);
    if (analyticsTargets && analyticsTargets.length > 0) {
      analyticsTargets.forEach((target: string) => {
        switch (target) {
          case EventProviders.MixPanel:
            trackEvent(eventName, eventProps);
            break;
          case EventProviders.AppsFlyer:
            isProdApp &&
              appsFlyer.logEvent(
                eventName,
                eventProps,
                (res) => console.log(res),
                (err) =>
                  console.error({
                    err,
                  })
              );
            break;
          case EventProviders.Firebase:
            sendCustomFirebaseEvent(eventName, eventProps);
            break;
          case EventProviders.Intercom:
            Intercom.logEvent(eventName, eventProps);
            break;
          case EventProviders.Facebook:
            AppEventsLogger.logEvent(eventName, eventProps);
            break;
          case EventProviders.NewRelic:
            newRelicLog({ eventName, ...eventProps });
            break;
          default:
            break;
        }
      });
    } else return trackEvent(eventName, eventProps);
  };
}

export function flush() {
  getMixpanel().flush();
}
