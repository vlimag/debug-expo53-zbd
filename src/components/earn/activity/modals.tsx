/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useMemo } from 'react';
import { TouchableOpacity } from 'react-native';

// Components
import { ModalSubCtaAction, ModalSubCtaTitle, Modal } from '../../modal';

// Constants
import { OffersActivityModalEnum } from '../../../constants/offers-activity';
import { SUPPORT_MENU } from '../../../constants/routes';

// Utils
import { formatRemainingTime, todayIsAfter } from '../../../utils/datetime';
import { navigate } from '../../../router/navigation-service';

export const EarnActivityModal = ({
  type,
  onClose,
  onIdVerificationClicked,
  reason,
  payableFrom,
}: {
  type: OffersActivityModalEnum | null;
  onClose: () => void;
  onIdVerificationClicked?: () => void;
  reason?: string;
  payableFrom?: string;
}) => {
  const modalContent = useMemo(() => {
    return {
      pending: {
        title: 'Why are my rewards pending?',
        description: `We're processing your reward and expect it to be confirmed ${formatRemainingTime({
          targetDate: payableFrom,
          prefix: 'in approximately ',
          returnTimeOnly: todayIsAfter(new Date(payableFrom)) ? true : false,
          timeEndedMessage: 'soon',
        })}. Thank you for your patience.`,
        subCtaTitle: onIdVerificationClicked ? 'Want to get paid faster?' : undefined,
        subCtaAction: onIdVerificationClicked ? 'Verify Now' : undefined,
        onSubCtaAction: onIdVerificationClicked
          ? () => {
              onClose();
              onIdVerificationClicked?.();
            }
          : undefined,
        ctaLabel: undefined,
        onButtonPress: undefined,
      },
      pending_verification: {
        title: 'Why are my rewards pending?',
        description: `To receive your rewards, we first need to confirm your identity. Following successful verification, your payout may take up to 24 hours to process.`,
        subCtaTitle: undefined,
        subCtaAction: onIdVerificationClicked ? 'Close' : undefined,
        onSubCtaAction: onIdVerificationClicked
          ? () => {
              onClose();
            }
          : undefined,
        ctaLabel: onIdVerificationClicked ? 'Verify Now' : 'Close',
        onButtonPress: () => {
          onClose();
          onIdVerificationClicked?.();
        },
      },
      rejected: {
        title: 'Why were my rewards rejected?',
        description: (
          <>
            We found the following problem: {'\n'} {reason}
          </>
        ),
        subCtaTitle: 'Need more help?',
        subCtaAction: 'Contact Support',
        onSubCtaAction: () => {
          onClose();
          navigate(SUPPORT_MENU);
        },
        ctaLabel: undefined,
        onButtonPress: undefined,
      },
      review: {
        title: 'Why are my rewards in review?',
        description: (
          <>
            We're reviewing your reward and expect the review to be completed in 7 business days. Thank you for your
            patience.
          </>
        ),
        subCtaTitle: undefined,
        subCtaAction: undefined,
        onSubCtaAction: undefined,
        ctaLabel: undefined,
        onButtonPress: undefined,
      },
    };
  }, [onClose, onIdVerificationClicked, reason, payableFrom]);

  const content = modalContent[type];

  if (!content) return null;

  const { title, description, subCtaAction, subCtaTitle, onSubCtaAction, ctaLabel, onButtonPress } = content;

  return (
    <Modal
      visible={!!type}
      onClose={onClose}
      title={title}
      onButtonPress={onButtonPress}
      description={description}
      ctaLabel={ctaLabel}
      maxWidthTitle={250}
      contentBelowButton={
        onSubCtaAction && (
          <>
            {subCtaTitle && <ModalSubCtaTitle>{subCtaTitle}</ModalSubCtaTitle>}
            <TouchableOpacity onPress={onSubCtaAction}>
              <ModalSubCtaAction>{subCtaAction} &#x2192;</ModalSubCtaAction>
            </TouchableOpacity>
          </>
        )
      }
    />
  );
};
