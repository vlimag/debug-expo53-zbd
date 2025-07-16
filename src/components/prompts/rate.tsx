import React, { useEffect, useState } from 'react';
import { Linking, Modal, Platform, Pressable, TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';

// Components
import { Button } from '../atoms/buttons/button';
import { Star } from '../atoms/star';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { colors, typo } from '../../theme';
import { PLATFORM_IOS } from '../../constants/platform';
import {
  ANDROID_APP_STORE_REVIEW,
  APPLE_APP_STORE_REVIEW,
  FEEDBACK_FORM,
  LEAVE_US_A_REVIEW,
  RATING,
  SKIP,
} from '../../constants/reviews';
import { RATE_PROMPT, RATE_PROMPT_SKIP } from '../../constants/tests';

// Hooks
import { usePromptConfig } from '../../hooks/query/usePrompts';

// Contexts
import { usePromptContext } from '../../contexts/prompts';

// Utils
import { trackReviewPrompt } from '../../analytics/mixpanel/events';

const StyledButton = styled(Button)`
  background-color: ${colors.lime};
  color: ${colors.black};
  border-radius: 25px;
  border-color: ${colors.black};
  border: solid;
`;

const CenteredView = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 0px 20px 0px 20px;
`;

const ModalView = styled.View`
  margin: 20px;
  background-color: ${colors.offWhite3};
  border-radius: 20px;
  padding: 40px 35px 35px 35px;
  align-items: center;
  width: 100%;
`;

const HeaderText = styled(PrimaryLabel)`
  font-size: 28px;
  text-align: center;
  margin: 0px 0px 20px 0px;
  color: ${colors.dark};
`;

const ModalText = styled(PrimaryLabel)`
  margin-bottom: 20px;
  text-align: center;
  font-size: 16px;
  color: ${colors.dark};
`;

const ButtonContainer = styled.View`
  width: 100%;
`;

const SkipText = styled(PrimaryLabel)`
  margin-top: 20px;
  font-size: 16px;
  font-family: ${typo.main.whyteBold};
  text-align: center;
  color: ${colors.dark};
`;

const StarsContainer = styled.View`
  display: flex;
  flex-direction: row;
  margin-bottom: 15px;
`;

export const RatePrompt = ({ show }: { show: boolean }) => {
  const [modalVisible, setModalVisible] = useState<boolean>(show);
  const [starsSelected, setStarsSelected] = useState<number>(0);
  const { savePostReview } = usePromptConfig();
  const { closePrompt } = usePromptContext();

  useEffect(() => {
    setModalVisible(show);
  }, [show]);

  const handleStarClick = (index: number) => {
    setStarsSelected(index + 1);
    savePostReview({ rating: index + 1, ctaClick: RATING });
    trackReviewPrompt({
      cta:
        index === 0
          ? 'one_star'
          : index === 1
          ? 'two_star'
          : index === 2
          ? 'three_star'
          : index === 3
          ? 'four_star'
          : 'five_star',
      rating: index + 1,
    });
  };

  const handleLeaveRating = () => {
    savePostReview({ ctaClick: LEAVE_US_A_REVIEW });
    Linking.openURL(Platform.OS === PLATFORM_IOS ? APPLE_APP_STORE_REVIEW : ANDROID_APP_STORE_REVIEW);
  };

  const handleGiveFeedback = () => {
    Linking.openURL(FEEDBACK_FORM);
    closePrompt();
  };

  const handleSkip = () => {
    savePostReview({ ctaClick: SKIP });
    closePrompt();
    trackReviewPrompt({ cta: SKIP });
  };

  return (
    <Modal visible={modalVisible} transparent onRequestClose={() => setModalVisible(!modalVisible)}>
      <CenteredView>
        <ModalView>
          <HeaderText testID={RATE_PROMPT}>Enjoying ZBD?</HeaderText>
          <ModalText>Let us know how we're doing.</ModalText>
          <StarsContainer>
            {Array.from({ length: 5 }, (_, index) => (
              <TouchableOpacity key={index} onPress={() => handleStarClick(index)}>
                <Star key={index} selected={index + 1 <= starsSelected} />
              </TouchableOpacity>
            ))}
          </StarsContainer>

          {starsSelected > 4 ? (
            <>
              <ModalText>Thanks! We'd love it if you could rate us on the app store.</ModalText>
              <ButtonContainer>
                <StyledButton textColor={colors.black} onPress={handleLeaveRating} text="Leave us a rating" />
              </ButtonContainer>
              <Pressable onPress={closePrompt}>
                <SkipText>Close</SkipText>
              </Pressable>
            </>
          ) : starsSelected > 0 ? (
            <>
              <ModalText>Thanks! We’d love to know how we can make ZBD better.</ModalText>
              <ButtonContainer>
                <StyledButton textColor={colors.black} onPress={handleGiveFeedback} text="Send us some feedback" />
              </ButtonContainer>
              <Pressable onPress={closePrompt}>
                <SkipText>Close</SkipText>
              </Pressable>
            </>
          ) : (
            <Pressable testID={RATE_PROMPT_SKIP} onPress={handleSkip}>
              <SkipText>Skip</SkipText>
            </Pressable>
          )}
        </ModalView>
      </CenteredView>
    </Modal>
  );
};
