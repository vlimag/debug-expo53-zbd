/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useMemo } from 'react';

import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { Image, ImageSourcePropType, ImageStyle } from 'react-native';

// Constants
import { LIGHT_THEME } from '../../../constants/themes';
import { colors, spacing } from '../../../theme';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { AFFILIATE_ROUTE, PASS_KYC_ROUTE } from '../../../constants/routes';

// Components
import { BannerEarnings } from '../../banner-earnings';
import { SmallCard } from '../../small-card';
import { AnimatedTouchable } from '../../animated-touchable';

// Selectors
import { selectPlaidLinkedAccounts } from '../../../selectors/plaid';
import { selectFiatBTCUSD } from '../../../selectors/fiat';

// Assets
import friendsSmallImg from '../../../assets/images/referrals/friends-small.png';
import completedImg from '../../../assets/images/complete-2.png';

// Utils
import { navigate } from '../../../router/navigation-service';
import { formatFiatValueToCurrency, formatSats } from '../../../utils/amounts';

// Hooks
import { useEarnPendingEarnings } from '../../../hooks/query/useEarnPendingEarnings';
import { useAmountInPreferredCurrency } from '../../../hooks/useAmountInPreferredCurrency';

const BannerWrapper = styled.View`
  gap: 12px;
  padding: 4px 0;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.offDark3)};
  padding: 12px 18px 12px 18px;
  border-radius: 16px;
  margin: 0 ${spacing.base * 3}px 0;
  flex-direction: row;
  justify-content: space-between;
  height: 99px;
`;

export const ActivityEarningsBanner = ({ onIdVerificationClicked }: { onIdVerificationClicked?: () => void }) => {
  const { data: pendingEarnings, isLoading: isPendingEarningsLoading } = useEarnPendingEarnings();
  const linkedPlaidAccounts = useSelector(selectPlaidLinkedAccounts);
  const btcUsdRate = useSelector(selectFiatBTCUSD);

  const { amountInPreferredCurrency, symbolInPreferredCurrency } = useAmountInPreferredCurrency({
    amountSats: pendingEarnings,
  });

  const Banners: Record<
    string,
    {
      label: string;
      image: ImageSourcePropType;
      imageWidth: number;
      imageHeight: number;
      route: string;
      onClick: () => void;
      style?: ImageStyle;
    }
  > = useMemo(
    () => ({
      referral: {
        label: 'Invite a friend & get a match of their earnings',
        image: friendsSmallImg,
        imageWidth: 57,
        imageHeight: 39,
        route: AFFILIATE_ROUTE,
        onClick: () => navigate(AFFILIATE_ROUTE),
      },
      idVerification: {
        label: 'Verify your account to get paid faster',
        image: completedImg,
        imageWidth: 65,
        imageHeight: 36,
        route: PASS_KYC_ROUTE,
        style: { top: 2 },
        onClick: onIdVerificationClicked,
      },
    }),
    []
  );

  const banner = useMemo(() => {
    if (onIdVerificationClicked) return Banners.idVerification;

    return Banners.referral;
  }, [Banners, onIdVerificationClicked, linkedPlaidAccounts?.length]);

  const { mainAmount, secondaryAmount } = useMemo(() => {
    return {
      mainAmount: formatSats(pendingEarnings?.toString() ?? '0'),
      secondaryAmount: `${formatFiatValueToCurrency(
        amountInPreferredCurrency,
        symbolInPreferredCurrency
      )} ${symbolInPreferredCurrency}`,
    };
  }, [pendingEarnings, amountInPreferredCurrency, symbolInPreferredCurrency, btcUsdRate]);

  return (
    <BannerWrapper>
      <BannerEarnings
        label="Your Pending Earnings:"
        mainAmount={mainAmount}
        isLoading={isPendingEarningsLoading}
        secondaryAmount={secondaryAmount}
      />
      <AnimatedTouchable onPress={banner.onClick}>
        <SmallCard
          image={
            <Image
              style={{ width: banner.imageWidth, height: banner.imageHeight, ...(banner.style ?? {}) }}
              source={banner.image}
              resizeMode={RESIZE_CONTAIN}
            />
          }
          text={banner.label}
        />
      </AnimatedTouchable>
    </BannerWrapper>
  );
};
