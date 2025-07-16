/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React from 'react';
import { TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { Modal, ModalDescriptionBold, ModalSubCtaAction } from './modal';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Constants
import { PASS_KYC_ROUTE } from '../constants/routes';
import { RESIZE_CONTAIN } from '../constants/image';
import { spacing } from '../theme/spacing';

// Hooks
import { useScreen } from '../hooks/useScreen';

// Utils
import { navigate } from '../router/navigation-service';

// Assets
import twoForTwoHeader from '../assets/images/referrals/two_for_two.png';

// Actions
import { setReferralTwoForTwoModal } from '../actions/app';

// Selectors
import { selectReferralTwoForTwoModal } from '../selectors/app';
import { selectHasRenderedScreen } from '../selectors/events';

const TopImage = styled.Image<{ $isTwoForTwo: boolean; $screenWidth: number }>`
  height: ${({ $screenWidth }) => ($screenWidth - spacing.base * 30) / 1.55 || 0}px;
  max-width: ${({ $screenWidth }) => $screenWidth - spacing.base * 30}px;
  margin-bottom: ${spacing.base * 1.5}px;
`;

export const TwoForTwoModal = () => {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const referralTwoForTwoModal = useSelector(selectReferralTwoForTwoModal);
  const hasRenderedScreen = useSelector(selectHasRenderedScreen);

  const handleClose = () => {
    dispatch(setReferralTwoForTwoModal({ referralTwoForTwoModal: false }));
  };

  const navigateToKyc = () => {
    handleClose();
    navigate(PASS_KYC_ROUTE);
  };

  return (
    <Modal
      topImage={<TopImage $screenWidth={screenWidth} source={twoForTwoHeader} resizeMode={RESIZE_CONTAIN} />}
      visible={!!referralTwoForTwoModal && !!hasRenderedScreen}
      onButtonPress={navigateToKyc}
      onClose={handleClose}
      title="Welcome to ZBD"
      descriptionMaxWidth={230}
      description={
        <>
          Verify your identity within 7 days and get your <ModalDescriptionBold>$2 in sats</ModalDescriptionBold>!
        </>
      }
      ctaLabel="Verify Now"
      contentBelowButton={
        <>
          <TouchableOpacity onPress={handleClose}>
            <ModalSubCtaAction>No Thanks</ModalSubCtaAction>
          </TouchableOpacity>
        </>
      }
    />
  );
};
