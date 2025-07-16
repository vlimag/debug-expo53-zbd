import React, { memo, useCallback, useState } from 'react';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { ViewStyle } from 'react-native';

// Components
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { CustomOfferMultiplier } from './custom-offer-bonus-multiplier';
import { AnimatedTouchable } from '../../animated-touchable';
import { CustomOfferStatus } from './custom-offer-status';
import { CustomOffersModal } from './custom-offers-modal';

// Utils
import { formatSats } from '../../../utils/amounts';
import { navigateCloseSheet } from '../../../router/navigation-service';

// Constants
import { colors, spacing, typo, vars } from '../../../theme';
import { BUY_BITCOIN_BANXA } from '../../../constants/routes';
import { EarnTab } from '../../../constants/earn';

// Analytics
import { trackAppHighValueClickHelper } from '../../../analytics/mixpanel/events';

// Types
import { CustomOfferStatuses, CustomOffersType } from '../../../types/launch-data';

// Assets
import coin from '../../../assets/images/bitcoin-sideways.png';

type localImage = {
  localImage?: string;
};

type SmallCardProps = {
  offer: Partial<CustomOffersType & localImage>;
  customWrapperStyle?: ViewStyle;
  eventProps?: {
    tab: EarnTab;
    feature: string;
    order?: number;
  };
};

const CardContainer = styled(AnimatedTouchable)`
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: 10px;
  padding: 10px;
  flex-direction: row;
  align-items: center;
  min-height: 90px;
`;

const Logo = styled(FastImage)`
  width: 40px;
  height: 40px;
  border-radius: 20px;
`;

const BonusContainer = styled.View`
  align-items: center;
  justify-content: center;
  background-color: ${colors.lime};
  padding: ${spacing.base}px ${spacing.base * 1.5}px;
  border-radius: ${vars.borderRadius}px;
`;

const MiddleContainer = styled.View`
  flex: 1;
  margin-left: ${spacing.base * 1.5}px;
  justify-content: center;
  padding-right: ${spacing.base * 2}px;
`;

const Title = styled(BoldLabel)`
  font-size: ${typo.size.medium}px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const CoinIcon = styled(FastImage)`
  width: 16px;
  height: 16px;
  margin-bottom: 2px;
`;

const AmountText = styled(BoldLabel)`
  font-size: ${typo.size.medium}px;
  color: ${colors.blackBlue};
`;

const AmountTextLineThrough = styled(BoldLabel)`
  font-size: ${typo.size.tiny}px;
  color: ${colors.blackBlue};
  text-decoration: line-through;
  margin-top: -6px;
`;

const BonusLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.small}px;
  color: ${colors.blackBlue};
  margin-top: -6px;
`;

export const CustomOfferBonusContainer = ({ offer }: SmallCardProps) =>
  offer.amount_sats && (
    <CustomOfferMultiplier offer={offer}>
      <BonusContainer>
        <CoinIcon source={coin} />
        {offer.status === CustomOfferStatuses.Bonus && !!offer.bonus_multiplier ? (
          <>
            <AmountText>{formatSats(String(offer.amount_sats * offer.bonus_multiplier))}</AmountText>
            <AmountTextLineThrough>{formatSats(String(offer.amount_sats))}</AmountTextLineThrough>
          </>
        ) : (
          <AmountText>{formatSats(String(offer.amount_sats))}</AmountText>
        )}
        <BonusLabel>sat Bonus</BonusLabel>
      </BonusContainer>
    </CustomOfferMultiplier>
  );

export const SmallCard = memo(({ offer, customWrapperStyle, eventProps }: SmallCardProps) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigateBuyBitcoinBanxa = useCallback(() => navigateCloseSheet(BUY_BITCOIN_BANXA), []);
  const showModal = useCallback(() => {
    setIsModalVisible(true);
    if (eventProps)
      trackAppHighValueClickHelper({
        tab: eventProps.tab,
        feature: eventProps.feature,
        feature_detail: offer?.title as string,
        order: eventProps.order,
      });
  }, []);
  const closeModal = useCallback(() => setIsModalVisible(false), []);
  if (!offer) return null;
  return (
    <CustomOfferStatus status={offer.status}>
      <CardContainer style={customWrapperStyle} onPress={offer.localImage ? navigateBuyBitcoinBanxa : showModal}>
        <Logo source={offer.localImage ? offer.localImage : { uri: offer.icon_url }} />
        <MiddleContainer>
          <Title>{offer.title}</Title>
          {offer.subtitle && <Description>{offer.subtitle}</Description>}
        </MiddleContainer>
        <CustomOfferBonusContainer offer={offer} />
      </CardContainer>
      <CustomOffersModal offer={offer} isVisible={isModalVisible} onClose={closeModal} />
    </CustomOfferStatus>
  );
});
