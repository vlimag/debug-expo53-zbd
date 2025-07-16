import React, { memo, useMemo } from 'react';
import { Modal, TouchableOpacity, Image } from 'react-native';
import styled from 'styled-components/native';

// Components
import { Icon } from '../../icon';
import { QuestGameCard } from './quest-game';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { MagicButton } from '../../atoms/buttons/magic-button';

// Constants
import { ICONS } from '../../../constants/icons';
import { colors, spacing, typo } from '../../../theme';
import { QUEST_MODAL_CONFIG } from '../../../constants/quests';

// Types
import { ArcadeQuestType, QuestType } from '../../../types/earn';

type QuestModalProps = {
  quest?: QuestType | ArcadeQuestType;
  isVisible: boolean;
  onClose: () => void;
  amount?: number;
  isArcade?: boolean;
  isExpired?: boolean;
};

const OverlayBackground = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: center;
  align-items: center;
`;

const ModalWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background7};
  padding: 20px;
  border-radius: 20px;
  width: 90%;
  align-items: center;
`;

const CloseButton = styled.TouchableOpacity`
  position: absolute;
  top: ${spacing.base * 2}px;
  right: ${spacing.base * 3}px;
`;

const CloseOverlay = styled.TouchableOpacity`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`;

const TitleText = styled(PrimaryLabel)`
  font-size: ${typo.size.medium2}px;
  text-align: center;
  margin-bottom: ${spacing.base}px;
`;

const BonusText = styled<{ $large: boolean }>(PrimaryLabel)`
  font-size: ${typo.size.medium4}px;
  text-align: center;
`;

const DescText = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  text-align: center;
  margin-top: ${spacing.base}px;
`;

const BottonContainer = styled.View`
  margin: 20px ${spacing.base * 3}px;
  align-items: center;
`;

const CloseLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
  margin-top: ${spacing.base * 2}px;
`;

export const QuestModal = memo(({ quest, isVisible, onClose, amount, isArcade, isExpired }: QuestModalProps) => {
  const modalProps = useMemo(
    () =>
      isArcade
        ? isExpired
          ? QUEST_MODAL_CONFIG.ARCADE_EXPIRED
          : QUEST_MODAL_CONFIG.ARCADE_CLAIMED
        : QUEST_MODAL_CONFIG.ADJOE,
    [isArcade, isExpired]
  );

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <OverlayBackground>
        <ModalWrapper>
          <CloseButton onPress={onClose}>
            <Icon name={ICONS.CLOSE} size={24} />
          </CloseButton>
          <TitleText>{modalProps.TITLE}</TitleText>
          <Image source={modalProps.IMAGE} style={{ width: 82, height: 91 }} />
          {quest?.offersData && (
            <>
              <BottonContainer>
                <BonusText>
                  {modalProps.SUBTITLE}
                  {` `}
                  <BonusText>
                    {amount} {modalProps.SUBTITLE_POSTFIX}
                  </BonusText>
                </BonusText>
                {modalProps.SUB_DESC && <DescText>{modalProps.SUB_DESC}</DescText>}
              </BottonContainer>
              <QuestGameCard quest={quest} isExpired={isExpired} />
            </>
          )}
          {isArcade ? (
            <MagicButton
              wrapperStyle={{ marginTop: spacing.base * 2 }}
              label="Start Again"
              onPress={onClose}
              bg={colors.magicBlue}
              labelColor={colors.white}
            />
          ) : (
            <TouchableOpacity onPress={onClose}>
              <CloseLabel>Close</CloseLabel>
            </TouchableOpacity>
          )}
        </ModalWrapper>
        <CloseOverlay onPress={onClose} />
      </OverlayBackground>
    </Modal>
  );
});
