import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { GenericNotification } from './generic-notification';

// Constants
import { WALLET_BALANCE_LIMIT_CACHE_KEY } from '../../constants/cache';
import {
  WALLET_BALANCE_LIMIT_REACHED,
  WALLET_BALANCE_LIMIT_REACHED_2,
  WALLET_BALANCE_LIMIT_REACHED__KYC_2,
} from '../../constants/messages';
import { WALLET_BALANCE_LIMIT_REACHED_TEST_ID } from '../../constants/tests';

// Services
import CacheService from '../../services/cache';

// Selectors
import { selectIdVerified } from '../../selectors/account';
import { selectWalletBalanceLimitClose } from '../../selectors/wallet';

const Wrapper = styled.View`
  margin: 15px 0 0 0;
`;

const hideNotification = async () => await CacheService.setValue(WALLET_BALANCE_LIMIT_CACHE_KEY, 1);
const getState = async () => await CacheService.getValueIfNotExpired(WALLET_BALANCE_LIMIT_CACHE_KEY, 35); // 127800);

export const WalletBalanceLimitReachedBanner = () => {
  const idVerified = useSelector(selectIdVerified);
  const limitReached = useSelector(selectWalletBalanceLimitClose);
  const [hideBanner, setHideBanner] = useState<boolean>(false);

  const onClose = async () => {
    await hideNotification();
    setHideBanner(true);
  };

  useEffect(() => {
    const checkBannerState = async () => {
      const state = await getState();
      setHideBanner(!!state);
    };

    checkBannerState();
  }, []);

  if (hideBanner || !limitReached) return null;

  return (
    <Wrapper testID={WALLET_BALANCE_LIMIT_REACHED_TEST_ID}>
      <GenericNotification
        boldPrefix={WALLET_BALANCE_LIMIT_REACHED}
        text={!idVerified ? WALLET_BALANCE_LIMIT_REACHED__KYC_2 : WALLET_BALANCE_LIMIT_REACHED_2}
        onClose={onClose}
      />
    </Wrapper>
  );
};
