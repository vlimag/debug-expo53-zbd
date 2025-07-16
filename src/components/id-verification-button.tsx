import { View, StyleSheet, ImageSourcePropType } from 'react-native';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { Onfido, OnfidoNFCOptions } from '@onfido/react-native-sdk';
import { useSelector } from 'react-redux';

// Constants
import { spacing } from '../theme';
import { PASS_KYC_SCREEN } from '../constants/id-verification';
import { PASS_KYC_ROUTE } from '../constants/routes';

// Components
import { Button } from './atoms/button';

// Actions
import {
  fetchIdVerificationStatusError,
  getOnfidoRunID,
  getOnfidoToken,
  setIdVerificationHitMaxAttempts,
  setLocalIsProcessing,
} from '../actions/id-verification';
import { clearBottomSheet } from '../actions/in-app-bottom-sheet';

// Selectors
import { selectUser } from '../selectors/account';
import { selectIdVerification } from '../selectors/id-verification';

// Utils
import { toastError } from '../utils/toast';
import { goBack, navigate } from '../router/navigation-service';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Analytics
import { trackKycStarted, trackKycSubmitted } from '../analytics/mixpanel/events';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignContent: 'center',
    justifyContent: 'center',
    paddingTop: 2 * spacing.base,
  },
  btnStyles: {
    height: 48,
    paddingVertical: 0,
    justifyContent: 'center',
    marginBottom: spacing.base * 2,
  },
});

type Props = {
  additionalAttributes?: Record<string, any>;
  onFinish?: (...args: Array<any>) => any;
  onCancel?: (...args: Array<any>) => any;
  styles?: Record<string, any>;
  verifyMeLocation?: string;
  fullName?: string;
  label?: string;
  image?: ImageSourcePropType;
  isDisabled?: boolean;
  onPress?: () => void;
};

export const IdVerificationButton = memo((props: Props) => {
  const {
    styles: overridingStyles = {},
    verifyMeLocation,
    fullName,
    label,
    image,
    isDisabled,
    onPress,
    onCancel,
    onFinish,
  } = props;
  const { isFetching } = useSelector(selectIdVerification);
  const accountData = useSelector(selectUser);
  const [startedVerification, setStartedVerification] = useState(false);
  const [processing, setProcessing] = useState(false);
  const dispatch = useAppDispatch();

  const initializeOnfido = useCallback(async () => {
    const returnedToken = await dispatch(getOnfidoToken());
    if (returnedToken?.shouldContactSupport) dispatch(setIdVerificationHitMaxAttempts());
    return returnedToken?.sdkToken;
  }, [dispatch]);

  const startSDK = useCallback(async () => {
    if (verifyMeLocation !== PASS_KYC_SCREEN) {
      dispatch(clearBottomSheet());
      return navigate(PASS_KYC_ROUTE);
    }

    try {
      setStartedVerification(true);
      if (accountData?.id) {
        const onfidoToken = await initializeOnfido();
        const workflowRunId = await dispatch(getOnfidoRunID());
        if (onfidoToken && workflowRunId) {
          trackKycStarted();
          // @ts-ignore
          Onfido.start({
            sdkToken: onfidoToken,
            workflowRunId,
            nfcOption: OnfidoNFCOptions.DISABLED,
          })
            .then(async () => {
              // Optimistic rendering
              setProcessing(true);
              dispatch(setLocalIsProcessing());

              // On Finish handlers
              onFinish?.();
              trackKycSubmitted();
              setStartedVerification(false);

              // Navigate back
              goBack();
            })
            .catch((err) => {
              dispatch(fetchIdVerificationStatusError());
              if (err.code === 'userExit') onCancel?.();
              setStartedVerification(false);
            });
        }
        if (!onfidoToken || !workflowRunId) toastError('Please check your name and try again.');
        setStartedVerification(false);
      }
    } catch (err) {
      setStartedVerification(false);
    }
  }, [verifyMeLocation, fullName, accountData?.id, dispatch, initializeOnfido, onCancel]);

  const buttonLabel = useMemo(
    () => label ?? (verifyMeLocation === PASS_KYC_SCREEN ? 'Verify ID now' : 'Verify Me'),
    [label, verifyMeLocation]
  );

  if (!accountData) return null;

  return (
    <View style={[styles.container, overridingStyles.container]}>
      <Button
        type={ButtonTypes.MAGIC_BLUE_BUTTON}
        isLoading={isFetching}
        isDisabled={isDisabled || processing || startedVerification}
        label={buttonLabel}
        image={image}
        onPress={onPress || startSDK}
        wrapperStyles={styles.btnStyles}
      />
    </View>
  );
});

export default IdVerificationButton;
