import React, { memo, useCallback, useEffect, useState } from 'react';
import { Modal, TouchableOpacity, Linking } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Selectors
import { selectAccountUserId } from '../../../selectors/account';

// Components
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { AutoResizeRemoteImage } from '../../image/dynamic-remote-image';
import { CustomOfferBonusContainer } from './card';
import { Button } from '../../atoms/button';

// Constants
import { typo } from '../../../theme';
import { spacing } from '../../../theme/spacing';

// Hooks
import { useScreen } from '../../../hooks/useScreen';
import { PRIMARY_BUTTON } from '../../../constants/buttons';

// Utils
import { formatSats } from '../../../utils/amounts';
import { getShouldShowCustomOffersModal, setLaunchCustomOffersModalSeen } from '../../../utils/custom-offers';

// Types
import { CustomOfferStatuses, CustomOffersType } from '../../../types/launch-data';

// Hooks
import { useAppsFlyerId } from '../../../hooks/use-appsflyer-id';
import { useCreateCustomOfferClick } from '../../../hooks/query/custom-offers/useCreateCustomOfferClick';

// Analytics
import { trackAppCustomOfferPopUp, trackAppCustomOfferView } from '../../../analytics/mixpanel/events';
import { toastError } from '../../../utils/toast';

const OverlayBackground = styled.TouchableOpacity`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;

const ModalContainer = styled.View<{ $screenHeight: number }>`
  background-color: ${({ theme }) => theme.colors.background7};
  padding: 20px;
  border-radius: 20px;
  width: 90%;
  max-height: ${({ $screenHeight }) => $screenHeight - 50}px;
  align-items: center;
  justify-content: center;

  /* iOS Shadow */
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.25;
  shadow-radius: 3.84px;

  /* Android Shadow */
  elevation: 5;
`;

const DescText = styled(PrimaryLabel)<{ $small?: boolean; $lineTrough?: boolean }>`
  font-size: ${({ $small }) => ($small ? typo.size.middle : typo.size.medium)}px;
  text-align: center;
  text-decoration: ${({ $lineTrough }) => ($lineTrough ? 'line-through' : 'none')};
`;

const CloseLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
`;

const BottomDescWrapper = styled.View`
  margin: ${spacing.base * 2}px 0;
  padding: 0 ${spacing.base}px;
`;

const HeaderContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

const Logo = styled(FastImage)`
  width: 36px;
  height: 36px;
`;

const Title = styled(BoldLabel)`
  margin-left: 10px;
  font-size: ${typo.size.medium}px;
`;

const TopDesc = styled(PrimaryLabel)`
  font-size: ${typo.size.medium3}px;
  margin: ${spacing.base * 2}px 0;
  text-align: center;
`;

const BonusContainer = styled.View`
  margin-right: -10px;
  margin-bottom: ${spacing.base * 2}px;
`;

type localImage = {
  localImage?: string;
};

// TODO: Set up a wapper around modals
export const CustomOffersModal = memo(
  ({
    offer,
    isVisible,
    onClose,
    oneTimeUse = false,
  }: {
    offer?: Partial<CustomOffersType & localImage>;
    isVisible?: boolean;
    onClose?: () => void;
    oneTimeUse?: boolean;
  }) => {
    const { screenHeight } = useScreen();
    const { appsflyerId } = useAppsFlyerId();
    const { data: clickData, createClickAsync } = useCreateCustomOfferClick();
    // Used to handle when no visible prop set in the parent
    // for one time use modals
    const [innerVisible, setInnerVisible] = useState(false);
    const [trackedSession, setTrackSession] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const userId = useSelector(selectAccountUserId);

    const handleSetInnerVisible = useCallback(async () => {
      const shouldShow = await getShouldShowCustomOffersModal();
      if (shouldShow && oneTimeUse) setInnerVisible(true);
    }, []);

    useEffect(() => {
      handleSetInnerVisible();
    }, []);

    const handleOnClose = useCallback(async () => {
      onClose?.();
      if (oneTimeUse) {
        setInnerVisible(false);
        await setLaunchCustomOffersModalSeen();
      }
      trackAppCustomOfferPopUp({
        custom_offer_id: offer.id,
        custom_offer_title: offer.title,
        custom_offer_amount_sats: offer.amount_sats,
        pop_up_result: 'close',
        pop_up_type: oneTimeUse ? 'bonus' : 'buy_bitcoin',
        custom_tracking_url: offer.offer_url,
      });
    }, [onClose]);

    useEffect(() => {
      if (offer) {
        if (isVisible && !trackedSession) {
          trackAppCustomOfferView({
            custom_offer_id: offer.id,
            custom_offer_title: offer.title,
            custom_offer_amount_sats: offer.amount_sats,
          });
          setTrackSession(true);
        }
      }
    }, [isVisible, offer]);

    const handleError = useCallback(() => {
      setInnerVisible(false);
      onClose?.();
      return toastError('Oops! Something went wrong. Please try again later.');
    }, [onClose]);

    const handlePress = useCallback(async () => {
      try {
        setIsLoading(true);
        const clickData = await createClickAsync({ offer: offer as CustomOffersType });

        if (!clickData?.id) return handleError();

        Linking.openURL(clickData.offer_url);
        trackAppCustomOfferPopUp({
          custom_offer_id: offer.id,
          custom_offer_title: offer.title,
          custom_offer_amount_sats: offer.amount_sats,
          pop_up_result: 'earn_now',
          pop_up_type: oneTimeUse ? 'bonus' : 'buy_bitcoin',
          custom_tracking_url: offer.offer_url,
        });
      } catch (error) {
        handleError();
        console.error('Error opening URL:', error);
      } finally {
        if (!oneTimeUse) handleOnClose();
        setIsLoading(false);
      }
    }, [handleOnClose, offer, userId, clickData?.id, appsflyerId, oneTimeUse]);

    const handleAmount = useCallback(() => {
      if (!offer) return 0;
      if (offer.status === CustomOfferStatuses.Bonus && offer.bonus_multiplier) {
        return formatSats(String(offer.amount_sats * offer.bonus_multiplier));
      }
      return formatSats(String(offer.amount_sats));
    }, [offer]);

    if (!offer) return null;

    return (
      <>
        <Modal visible={isVisible || innerVisible} transparent animationType="fade">
          <OverlayBackground onPress={handleOnClose} activeOpacity={1}>
            <ModalContainer $screenHeight={screenHeight}>
              <HeaderContainer>
                <Logo source={offer?.localImage ? offer.localImage : { uri: offer.icon_url }} />
                <Title>{offer.title}</Title>
              </HeaderContainer>
              <TopDesc>{'Complete your first trade\nto earn!'}</TopDesc>
              {offer.status === CustomOfferStatuses.Bonus ? (
                <BonusContainer>
                  <CustomOfferBonusContainer offer={offer} />
                </BonusContainer>
              ) : (
                (!!offer.banner_url || !!offer.bonus_banner_url) && (
                  <AutoResizeRemoteImage imageUrl={offer.banner_url || offer.bonus_banner_url} />
                )
              )}
              <Button
                type={PRIMARY_BUTTON}
                wrapperStyles={{ marginTop: spacing.base * (!!offer.banner_url || !!offer.bonus_banner_url ? 2.5 : 0) }}
                label={`Earn ${handleAmount()} sats`}
                onPress={handlePress}
                isDisabled={isLoading}
                isLoading={isLoading}
              />
              <TouchableOpacity onPress={handleOnClose} style={{ marginTop: spacing.base * 2 }}>
                <CloseLabel>Close</CloseLabel>
              </TouchableOpacity>
              {!!offer.disclaimer_text && (
                <BottomDescWrapper>
                  <DescText $small>{offer.disclaimer_text}</DescText>
                </BottomDescWrapper>
              )}
            </ModalContainer>
          </OverlayBackground>
        </Modal>
      </>
    );
  }
);
