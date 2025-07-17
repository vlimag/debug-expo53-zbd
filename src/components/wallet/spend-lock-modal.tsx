import FastImage from '@d11/react-native-fast-image';
import React from 'react';
import styled from 'styled-components/native';

// Hooks
import { useSpendLock } from '../../hooks/use-spend-lock';

// Components
import { Modal } from '../modal';

// Assets
import lock from '../../assets/images/lock.png';
import pending from '../../assets/images/pending-2.png';

// Constants
import { spacing } from '../../theme';

const LockImg = styled(FastImage)`
  width: 92px;
  height: 78px;
  margin-bottom: ${spacing.base * 3}px;
`;

const PendingImg = styled(FastImage)`
  width: 96px;
  height: 84px;
  margin-bottom: ${spacing.base * 2}px;
`;

const ModalContent = {
  lock: {
    title: 'Your wallet is locked',
    description: (
      <>
        Spending is temporarily locked on your wallet while we make sure your account is safe - but
        don’t worry, you can still earn, and your sats will be safe and sound. {'\n'}
        {'\n'}Wallets are usually unlocked within 1 hour, but may take up to 24. Please check back
        later, and contact support if you continue to have issues.
      </>
    ),
    topImage: <LockImg source={lock} />,
  },
  pending: {
    title: 'Your funds are pending.',
    description:
      'Thank you for verifying your identity. Your funds will typically be available within 15-60 minutes.',
    topImage: <PendingImg source={pending} />,
  },
};

export const SpendLockModal = ({
  visible,
  onClose,
  isCheckingKycStatus,
}: {
  visible: boolean;
  onClose: () => void;
  isCheckingKycStatus: boolean;
}) => {
  const { spendLockShouldKyc, spendLock, spendLockPending } = useSpendLock();

  const content =
    spendLockShouldKyc || spendLock
      ? ModalContent.lock
      : spendLockPending
      ? ModalContent.pending
      : null;

  if (!content && !isCheckingKycStatus) return null;

  const { title, description, topImage } = content;

  return (
    <Modal
      isLoading={isCheckingKycStatus}
      topImage={topImage}
      visible={visible}
      title={title}
      description={description}
      onClose={onClose}
    />
  );
};
