import Toast from 'react-native-toast-message';
import { Text, View, SafeAreaView, Platform } from 'react-native';
import React from 'react';
import styled from 'styled-components/native';

// Constants
import { PLATFORM_IOS } from '../constants/platform';
import { ICONS, REMIX } from '../constants/icons';
import { colors, typo } from '../theme';
import { CANNOT_SERVE_USERS_IN_YOUR_REGION } from '../constants/messages';

// Components
import { Icon } from '../components/icon';

// Analytics
import { trackToastError, trackToastInfo } from '../analytics/mixpanel/events';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { EventProviders } from '../constants/analytics';

const INFO_NOTIFIER_TYPE = 'info';

export const ERROR_NOTIFIER_TYPE = 'error';
const SUCCESS_NOTIFIER_TYPE = 'success';
const WARNING_NOTIFIER_TYPE = 'warning';
const NETWORK_LOADING_NOTIFIER_TYPE = 'networkLoading';
const ICONS_MAP = {
  [INFO_NOTIFIER_TYPE]: ICONS.RMX_QUESTION_LINE,
  [ERROR_NOTIFIER_TYPE]: ICONS.RMX_ERROR_WARNING_LINE,
  [SUCCESS_NOTIFIER_TYPE]: ICONS.RMX_THUMBS_UP_LINE,
  [WARNING_NOTIFIER_TYPE]: ICONS.RMX_ERROR_WARNING_LINE,
  [NETWORK_LOADING_NOTIFIER_TYPE]: ICONS.RMX_LOADER_2_LINE,
};
const ICONS_COLOR_MAP = {
  [INFO_NOTIFIER_TYPE]: colors.magicBlue,
  [ERROR_NOTIFIER_TYPE]: colors.red2,
  [SUCCESS_NOTIFIER_TYPE]: colors.green2,
  [WARNING_NOTIFIER_TYPE]: colors.red2,
  [NETWORK_LOADING_NOTIFIER_TYPE]: colors.magicBlue,
};

export const TOAST_TYPES = {
  INFO_NOTIFIER_TYPE,
  ERROR_NOTIFIER_TYPE,
  SUCCESS_NOTIFIER_TYPE,
  WARNING_NOTIFIER_TYPE,
  NETWORK_LOADING_NOTIFIER_TYPE,
};

const getMarginTop = () => Platform.OS === PLATFORM_IOS ? '48px' : '20px';
const NotifierStyledWrapper = styled(SafeAreaView)`
  margin: ${({ $isStatic }) => ($isStatic ? `${getMarginTop()} 0 0px` : `${getMarginTop()} 20px`)};
  border-radius: 100px;
  border: 3px solid transparent;
  z-index: 500000;
  background-color: ${({ theme }) => theme?.colors?.toastAlertBg || colors.lightGray2};
`;

const NotifierContent = styled(View)`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-direction: row;
  padding: 8px 18px 8px 10px;
`;

const NotifierText = styled(Text)`
  font-family: ${typo.main.whyteRegular};
  font-size: 13px;
  line-height: 15px;
  padding-left: 8px;
  text-align: left;
  margin-top: 4px;
  letter-spacing: 0.25px;
  color: ${({ theme }) => theme?.colors?.toastAlertText || colors.dark};
  flex-shrink: 1;
`;

const IconWrapper = styled(View)`
  border-radius: 100px;
  height: 35px;
  width: 35px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

export enum NotifierType {
  Info = INFO_NOTIFIER_TYPE,
  Error = ERROR_NOTIFIER_TYPE,
  Success = SUCCESS_NOTIFIER_TYPE,
  Warning = WARNING_NOTIFIER_TYPE,
  NetworkLoading = NETWORK_LOADING_NOTIFIER_TYPE,
}

type Props = {
  text1: string;
  isStatic?: Boolean;
  type: NotifierType;
};

export const NotifierComponent = ({ text1, type, isStatic }: Props) => {
  return (
    <NotifierStyledWrapper $isStatic={!!isStatic}>
      <NotifierContent>
        <IconWrapper
          style={{
            backgroundColor: ICONS_COLOR_MAP[type],
          }}
        >
          <Icon name={ICONS_MAP[type]} type={REMIX} color={colors.white} size={20} />
        </IconWrapper>
        <NotifierText>{text1}</NotifierText>
      </NotifierContent>
    </NotifierStyledWrapper>
  );
};

export const toastConfig = {
  [SUCCESS_NOTIFIER_TYPE]: (props) => <NotifierComponent {...props} type={SUCCESS_NOTIFIER_TYPE} />,
  [ERROR_NOTIFIER_TYPE]: (props) => <NotifierComponent {...props} type={ERROR_NOTIFIER_TYPE} />,
  [WARNING_NOTIFIER_TYPE]: (props) => <NotifierComponent {...props} type={WARNING_NOTIFIER_TYPE} />,
  [INFO_NOTIFIER_TYPE]: (props) => <NotifierComponent {...props} type={INFO_NOTIFIER_TYPE} />,
  [NETWORK_LOADING_NOTIFIER_TYPE]: (props) => <NotifierComponent {...props} type={NETWORK_LOADING_NOTIFIER_TYPE} />,
};

export const toast = ({ message, type }: { message: string; type: string }) =>
  Toast.show({
    type,
    text1: message,
  });

export const toastInfo = (message: string) => {
  trackToastInfo({
    message,
    analyticsTargets: [EventProviders.MixPanel, EventProviders.NewRelic],
  });
  return toast({ message, type: INFO_NOTIFIER_TYPE });
};

export const toastFlags = { altertedUserOfUnsupportedRegion: false };

export const toastError = (message: string, httpProps: Record<string, any> = {}) => {
  // we redirect to the unsupported region screen on this message, from there the user can retry and we'll reset this flag and show the error toast again on failure
  if (message.includes(CANNOT_SERVE_USERS_IN_YOUR_REGION)) {
    if (toastFlags.altertedUserOfUnsupportedRegion) return;
    toastFlags.altertedUserOfUnsupportedRegion = true;
  }
  const eventProps = {
    httpMessage: httpProps?.message,
    httpMethod: httpProps?.method,
    httpRoute: httpProps?.route,
    httpCode: httpProps?.code,
  };
  trackToastError({
    message,
    ...eventProps,
  });
  newRelicLog({
    eventName: 'app_error_toast',
    level: NewRelicLogLevel.Error,
    message: `ErrorToast: ${message}`,
    ...eventProps,
  });
  return toast({ message, type: ERROR_NOTIFIER_TYPE });
};

export const toastSuccess = (message: string) => toast({ message, type: SUCCESS_NOTIFIER_TYPE });

export const toastWarning = (message: string) => toast({ message, type: WARNING_NOTIFIER_TYPE });

export const toastNetworkLoading = (message: string) => toast({ message, type: NETWORK_LOADING_NOTIFIER_TYPE });
