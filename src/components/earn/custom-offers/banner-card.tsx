import React, { memo, useCallback } from 'react';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';

// Components
import { Button } from '../../atoms/button';
import { CustomOffersModal } from './custom-offers-modal';
import { CustomOfferStatus } from './custom-offer-status';
import { AnimatedTouchable } from '../../animated-touchable';
import { AutoResizeRemoteImage } from '../../image/dynamic-remote-image';
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { CustomOfferMultiplier } from './custom-offer-bonus-multiplier';

// Constants
import { colors, spacing, typo } from '../../../theme';
import { PRIMARY_BUTTON } from '../../../constants/buttons';

// Types
import { CustomOfferStatuses, CustomOffersType } from '../../../types/launch-data';

// Assets
import coin from '../../../assets/images/bitcoin-sideways.png';

// Utils
import { formatSats } from '../../../utils/amounts';

const Container = styled(AnimatedTouchable)`
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: 10px;
  overflow: hidden;
  padding: ${spacing.base * 2}px;
  margin-bottom: ${spacing.base}px;
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${spacing.base * 2}px;
  justify-content: space-between;
`;

const Logo = styled(FastImage)`
  width: 40px;
  height: 40px;
  border-radius: 20px;
`;

const Title = styled(BoldLabel)`
  margin-left: 10px;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium}px;
  flex: 1;
`;

const AmountCrossedLine = styled(BoldLabel)`
  text-decoration: line-through;
  color: ${colors.blackBlue};
  font-size: ${typo.size.tiny}px;
`;

const BonusContainer = styled.View`
  background-color: ${colors.lime};
  padding: 5px 10px;
  border-radius: 5px;
  flex-direction: row;
`;

const Disclaimer = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  margin-top: ${spacing.base}px;
  text-align: center;
`;

const CoinIcon = styled(FastImage)`
  width: 16px;
  height: 16px;
  margin-right: 5px;
  margin-top: 1px;
`;

const BonusText = styled(PrimaryLabel)`
  color: ${colors.blackBlue};
`;

const BoldBonus = styled(BoldLabel)`
  color: ${colors.blackBlue};
`;

export const BannerCard = memo(({ offer, showBottomCTA }: { offer: CustomOffersType; showBottomCTA?: boolean }) => {
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const closeModal = useCallback(() => setIsModalVisible(false), []);

  const handleBonusAmount = useCallback(() => {
    if (offer.status === CustomOfferStatuses.Bonus) {
      return offer.amount_sats * offer.bonus_multiplier;
    }
    return offer.amount_sats;
  }, [offer]);

  const handlePress = useCallback(() => {
    return setIsModalVisible(true);
  }, []);

  if (!offer) return;

  return (
    <CustomOfferStatus status={offer.status}>
      <Container onPress={handlePress}>
        <Header>
          {offer.icon_url && <Logo source={{ uri: offer.icon_url }} />}
          <Title>{offer.title}</Title>
          <CustomOfferMultiplier offer={offer}>
            <BonusContainer>
              <CoinIcon source={coin} />
              <BonusText>
                <BoldBonus>{formatSats(String(handleBonusAmount()))}</BoldBonus> sat Bonus
                {offer.status === CustomOfferStatuses.Bonus && (
                  <AmountCrossedLine>{`\n   ${formatSats(String(offer.amount_sats))}`}</AmountCrossedLine>
                )}
              </BonusText>
            </BonusContainer>
          </CustomOfferMultiplier>
        </Header>
        <AutoResizeRemoteImage
          imageUrl={
            offer.status === CustomOfferStatuses.Bonus ? offer.bonus_banner_url || offer.banner_url : offer.banner_url
          }
        />
        {showBottomCTA && (
          <>
            <Button
              wrapperStyles={{ marginVertical: spacing.base * 2 }}
              label={`Earn ${formatSats(String(offer.amount_sats))} sats`}
              type={PRIMARY_BUTTON}
              onPress={handlePress}
            />
            <Disclaimer>{offer.disclaimer_text}</Disclaimer>
          </>
        )}
      </Container>
      <CustomOffersModal offer={offer} isVisible={isModalVisible} onClose={closeModal} />
    </CustomOfferStatus>
  );
});
