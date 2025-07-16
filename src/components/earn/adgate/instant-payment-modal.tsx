import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';
import { BlurView } from '@react-native-community/blur';

// Components
import { Button } from '../../atoms/button';
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { SmallItem } from './arcade-preview';

// Constants
import { colors, typo, vars } from '../../../theme';
import { PRIMARY_BUTTON } from '../../../constants/buttons';
import { spacing } from '../../../theme/spacing';
import { isAndroid } from '../../../constants/is-platform';
import { ADGATE_OFFERS_ROUTE, GAMING_ROUTE } from '../../../constants/routes';
import { DARK_THEME } from '../../../constants/themes';

// Utils
import { isBoolean } from '../../../utils/type';
import { navigate } from '../../../router/navigation-service';

// Hooks
import { useAdgateOffers } from '../../../hooks/query/useAdgateOffers';
import { useScreen } from '../../../hooks/useScreen';
import { useArcadeQuest } from '../../../hooks/query/useArcadeQuest';
import { useAdgate } from '../../../hooks/useAdgate';
import { useLaunchDataAuth } from '../../../hooks/query/useLaunchDataAuth';

// Assets
import arcadeLogo from '../../../assets/images/earn/arcade.png';

// Types
import { AdgateOffer } from '../../../types/earn/adgate';

const OverlayBackground = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
`;

const ModalWrapper = styled.ScrollView`
  flex-grow: 0;
  flex-shrink: 1;
  border-radius: 20px;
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

const DescTextDark = styled(DescText)<{ $small?: boolean; $lineTrough?: boolean }>`
  color: ${colors.blackBlue};
`;

const GamesWrapper = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  margin-top: 10px;
  justify-content: space-between;
  margin-bottom: ${spacing.base}px;
`;

const TopDescWrapper = styled.View`
  margin: ${spacing.base * 2}px 0;
`;

const CloseLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
`;

const BottomDescWrapper = styled.View`
  margin: ${spacing.base * 2}px 0;
  padding: 0 ${spacing.base}px;
`;

const InfoWrapper = styled.View`
  width: 100%;
  align-items: center;
  margin: ${spacing.base * 2}px 0;
  padding: ${spacing.base * 3}px ${spacing.base * 2}px;
  background-color: ${colors.lime};
  border-radius: ${vars.borderRadius}px;
`;

const InfoText = styled(PrimaryLabel)`
  font-size: ${typo.size.medium3}px;
  text-align: center;
  color: ${colors.blackBlue};
  margin: -${spacing.base}px 0;
`;

export const AdgateInstantModal = memo(
  ({ isVisible = null, onClose: onCloseAux }: { isVisible?: boolean; onClose?: () => void }) => {
    const { screenWidth, screenHeight } = useScreen();
    const { data: offersData, isFetching } = useAdgateOffers();
    const { adgateData } = useLaunchDataAuth();
    const { data: arcadeQuestData } = useArcadeQuest();
    const { quest } = arcadeQuestData || {};
    const [offers, setOffers] = useState([]);
    const { launchAdgate } = useAdgate();
    const [hideModal, setHideModal] = useState(false);
    const theme = useTheme();
    const cardProps = useMemo(
      () => ({
        slice: 3,
        itemWidth: screenWidth / 3 - spacing.base * 6,
        renderSats: false,
        renderTitle: false,
        sortFunc: (a, b) => a.rank - b.rank,
      }),
      []
    );

    const adgateInstantShouldShow = useMemo(() => adgateData?.data?.instantPayment?.shouldShow, [adgateData]);

    const onClose = () => {
      if (onCloseAux) {
        onCloseAux();
        return;
      }
      setHideModal(true);
    };
    useEffect(() => {
      if (Array.isArray(offersData?.offers))
        setOffers(offersData.offers.sort(cardProps.sortFunc).slice(0, cardProps.slice));
    }, [offersData]);

    const onPressHandler = useCallback(() => {
      navigate(GAMING_ROUTE);
      setHideModal(true);
      onClose?.();
    }, []);

    const onPressCardHandler = useCallback(() => {
      setHideModal(true);
      onClose?.();
      if (isAndroid) {
        navigate(ADGATE_OFFERS_ROUTE);
      } else {
        launchAdgate();
      }
    }, []);

    return (
      <>
        <Modal
          visible={isBoolean(isVisible) ? isVisible : !!offers?.length && !!adgateInstantShouldShow && !hideModal}
          transparent
          animationType="slide"
        >
          <BlurView
            style={{ position: 'absolute', flex: 1, height: '100%', width: '100%' }}
            blurType={theme.type === DARK_THEME ? 'extraDark' : 'xlight'}
            blurAmount={15}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.5)"
          />
          <OverlayBackground>
            <ModalWrapper
              contentContainerStyle={{
                paddingVertical: 10,
                paddingHorizontal: 2,
                width: '100%',
              }}
              showsVerticalScrollIndicator={false}
            >
              <ModalContainer $screenHeight={screenHeight}>
                <Image source={arcadeLogo} style={{ width: 148, height: 31 }} />
                <TopDescWrapper>
                  <DescText>
                    You now have <BoldLabel>instant confirmation</BoldLabel> on all ZBD Arcade games.
                  </DescText>
                </TopDescWrapper>
                <DescText $small $lineTrough>
                  Confirms in 32 days
                </DescText>
                <DescText $small>
                  {' '}
                  <BoldLabel style={{ color: colors.darkBlue }}>Now Confirms instantly</BoldLabel>
                </DescText>
                <InfoWrapper>
                  <InfoText>
                    {'Play 3 Arcade games\n and get a'}
                    <BoldLabel> 50% bonus!</BoldLabel>
                  </InfoText>
                  {isFetching ? (
                    <ActivityIndicator style={{ marginVertical: 16 }} size={20} color={theme.colors.textPrimary} />
                  ) : (
                    <>
                      <DescTextDark style={{ marginTop: spacing.base * 3 }}>Top Games</DescTextDark>
                      <GamesWrapper>
                        {offers.map((offer: AdgateOffer) => (
                          <SmallItem
                            key={offer.id}
                            item={offer}
                            width={cardProps.itemWidth}
                            renderSats={cardProps.renderSats}
                            renderTitle={cardProps.renderTitle}
                            bannerRight={5}
                            instantPayment
                            onPress={onPressCardHandler}
                          />
                        ))}
                      </GamesWrapper>
                    </>
                  )}
                  <Button
                    type={PRIMARY_BUTTON}
                    label={quest?.status ? 'More Details' : 'Start Quest'}
                    onPress={onPressHandler}
                  />
                </InfoWrapper>
                <TouchableOpacity onPress={onClose}>
                  <CloseLabel>Close</CloseLabel>
                </TouchableOpacity>
                <BottomDescWrapper>
                  <DescText $small>
                    Cheating may result in loss of instant confirmations. Confirmation times shown inside the Arcade no
                    longer apply. You will receive your payout once the task is marked as pending.
                  </DescText>
                </BottomDescWrapper>
              </ModalContainer>
            </ModalWrapper>
          </OverlayBackground>
        </Modal>
      </>
    );
  }
);
