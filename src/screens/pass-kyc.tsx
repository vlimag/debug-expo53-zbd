import React, { useEffect, useCallback, useMemo } from 'react';
import styled, { useTheme } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';

// Assets
import complete from '../assets/images/complete.png';
import verificationWarning from '../assets/images/verification-warning.png';
import lock from '../assets/images/lock-3.png';
import pending from '../assets/images/pending-2.png';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import IdVerificationButton from '../components/id-verification-button';

// Constants
import { ICONS } from '../constants/icons';
import { spacing, typo } from '../theme';
import {
  IdVerificationNavigationOriginEnum,
  PASS_KYC_SCREEN,
  POLL_STATUS_INTERVAL,
  VerificationState,
} from '../constants/id-verification';
import { SUPPORT_MENU } from '../constants/routes';

// Actions
import { fetchIdVerificationStatus } from '../actions/id-verification';
import { fetchUser } from '../actions/user';
import { fetchWallet } from '../actions/fetch-wallet';

// Selectors
import { selectIdVerification, selectIdVerificationHitMaxAttempts } from '../selectors/id-verification';
import { selectUserFullname } from '../selectors/account';

// Utils
import { goBack, navigate } from '../router/navigation-service';
import { toastInfo, toastSuccess } from '../utils/toast';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const Container = styled.View`
  flex: 1;
  align-items: center;
  padding: ${spacing.base * 3}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
  text-align: center;
  margin-top: ${spacing.base * 2}px;
  line-height: 30px;
  max-width: 250px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  text-align: center;
  margin-top: ${spacing.base * 2}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: 0 ${spacing.base * 2}px;
`;

const StatusImage = styled(FastImage)`
  width: 142px;
  height: 121px;
  margin-top: ${spacing.base * 4}px;
  margin-bottom: ${spacing.base * 2}px;
`;

const SupportLink = styled(PrimaryLabel)`
  text-decoration-line: underline;
`;

const ButtonContainer = styled.View`
  position: absolute;
  bottom: ${spacing.base * 3}px;
  left: ${spacing.base * 3}px;
  right: ${spacing.base * 3}px;
`;

const VERIFICATION_STATES = {
  [VerificationState.Processing]: {
    image: pending,
    title: 'Your verification is in processing',
    description: (handleSupportPress: () => void) => (
      <>
        You will be notified via email when your verification is complete.{'\n\n'}
        This process typically takes under 5 minutes, but occasionally takes longer. If you do not receive an update in
        3 business days, please <SupportLink onPress={handleSupportPress}>contact support</SupportLink>.
      </>
    ),
    button: {
      label: 'Processing...',
      disabled: true,
      onPress: undefined,
    },
  },
  [VerificationState.Approved]: {
    image: complete,
    title: 'Your verification has been approved!',
    description: `You can now use all of ZBD's cash out features. Get stacking!`,
    button: {
      label: 'Close',
      disabled: false,
      onPress: goBack,
    },
  },
  [VerificationState.Rejected]: {
    image: verificationWarning,
    title: 'Verification Failed',
    description: (handleSupportPress: () => void) => (
      <>
        We were unable to verify your identity. Please{' '}
        <SupportLink onPress={handleSupportPress}>contact support</SupportLink> for assistance.
      </>
    ),
    button: {
      label: 'Retry',
      disabled: false,
      onPress: undefined,
    },
  },
  initial: {
    image: lock,
    title: 'Verify your ID to use this feature',
    description: (
      <>
        You have basic access allowing you to earn on ZBD, but you’ll need to get verified to cash out. {'\n'}
        {'\n'}You’ll be required to upload an official form of identification and take a photo of yourself. {'\n'}
        {'\n'}This is quick and should take under five minutes. Once verified, your funds will typically be available
        within 15-60 minutes.
      </>
    ),
    button: {
      label: 'Verify ID now',
      disabled: false,
      onPress: undefined,
    },
  },
  [IdVerificationNavigationOriginEnum.OffersActivityScreen]: {
    image: pending,
    title: 'Verify your ID to get paid faster',
    description: (
      <>
        Verify your identity to speed up your reward payouts. This helps ZBD safeguard against fraud.{'\n'}
        {'\n'}You’ll be required to upload an official form of identification and take a photo of yourself. This is
        quick and should take under five minutes.{'\n'}
        {'\n'}Once verified, wait times for new reward payouts will be significantly reduced or gone.
      </>
    ),
    button: {
      label: 'Verify ID now',
      disabled: false,
      onPress: undefined,
    },
  },
  [IdVerificationNavigationOriginEnum.ReferralsScreen]: {
    image: lock,
    title: 'Verify your ID to use this feature',
    description: (
      <>
        You’ll be required to upload an official form of identification and take a photo of yourself. {'\n'}
        {'\n'}This is quick and should take under five minutes. Once verified, your funds will typically be available
        within 15-60 minutes.
      </>
    ),
    button: {
      label: 'Verify ID now',
      disabled: false,
      onPress: undefined,
    },
  },
};

export const PassKycScreen = (props?: {
  route?: { params: { navigationOrigin?: IdVerificationNavigationOriginEnum } };
}) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { status: verificationStatus } = useSelector(selectIdVerification);
  const hitMaxAttempts = useSelector(selectIdVerificationHitMaxAttempts);
  const userFullName = useSelector(selectUserFullname);
  const pollStatus = useCallback(() => {
    const interval = setInterval(() => {
      dispatch(fetchIdVerificationStatus());
      if ([VerificationState.Approved, VerificationState.Rejected].includes(verificationStatus)) {
        clearInterval(interval);
      }
    }, POLL_STATUS_INTERVAL);

    return () => clearInterval(interval);
  }, [dispatch, verificationStatus]);

  const { navigationOrigin } = props?.route?.params ?? {};

  const handleIdVerificationFinish = async () => {
    await dispatch(fetchUser());
    await dispatch(fetchIdVerificationStatus());

    toastSuccess(
      'Your verification is now in progress. We will notify you shortly in the app and over email. You may still use the app while verification is processing.'
    );
  };

  useEffect(() => {
    dispatch(fetchIdVerificationStatus());
    if (verificationStatus === VerificationState.Processing) {
      const cleanup = pollStatus();
      return () => cleanup();
    }
    if (verificationStatus === VerificationState.Approved) {
      // this is here as a fallback to some syncing issues between mobile app and platform
      dispatch(fetchUser());
      dispatch(fetchWallet());
    }
  }, [verificationStatus, pollStatus]);

  const handleSupportPress = () => {
    navigate(SUPPORT_MENU);
  };

  const navigateSupport = useCallback(() => {
    navigate(SUPPORT_MENU);
  }, []);

  const contactSupportDescription = useCallback(
    () => (
      <>
        After multiple attempts, we were unable to verify your identity. Please click the button below to contact
        support.
      </>
    ),
    []
  );

  if (hitMaxAttempts) {
    VERIFICATION_STATES.rejected.button.onPress = navigateSupport;
    VERIFICATION_STATES.rejected.button.label = 'Contact Support';
    VERIFICATION_STATES.rejected.description = contactSupportDescription;
  }

  const currentState = useMemo(() => {
    if (verificationStatus) return VERIFICATION_STATES[verificationStatus] ?? VERIFICATION_STATES.initial;

    if (navigationOrigin && VERIFICATION_STATES[navigationOrigin]) return VERIFICATION_STATES[navigationOrigin];

    return VERIFICATION_STATES.initial;
  }, [verificationStatus, navigationOrigin]);

  const description =
    typeof currentState?.description === 'function'
      ? currentState?.description(handleSupportPress)
      : currentState?.description;

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        title="Verify Your Identity"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Container>
        <StatusImage source={currentState?.image} resizeMode="contain" />
        <Title>{currentState?.title}</Title>
        <Description>{description}</Description>
        <ButtonContainer>
          <IdVerificationButton
            verifyMeLocation={PASS_KYC_SCREEN}
            onFinish={handleIdVerificationFinish}
            onCancel={() => toastInfo('You have cancelled the ID verification process.')}
            label={currentState?.button?.label}
            isDisabled={currentState?.button?.disabled}
            onPress={currentState?.button?.onPress}
            fullName={userFullName}
          />
        </ButtonContainer>
      </Container>
    </ScreenWrapperContainer>
  );
};
