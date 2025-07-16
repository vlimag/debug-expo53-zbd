import React, { memo, useEffect, useState } from 'react';
import { Modal, Pressable } from 'react-native';
import styled from 'styled-components/native';

// Actions
import { setIsFromOnboarding } from '../actions/app-setting';

// Utils
import {
  getHaveSeenRewardsSdkMsg,
  getRewardsSdkData,
  removeRewardsSdkData,
  setHaveSeenRewardsSdkMsg,
} from '../utils/rewards-sdk';
import { toastError, toastSuccess } from '../utils/toast';

// Analytics
import { trackLinkSdk } from '../analytics/mixpanel/events';

// Components
import { GameIcons } from '../screens/rewards-sdk';
import { Button } from './atoms/button';

// Constants
import { typo } from '../theme';
import { PUSH_NOTIFICATION_DENY_ID } from '../constants/tests';
import { PRIMARY_BUTTON } from '../constants/buttons';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useRewardsSdk } from '../hooks/useRewardsSdk';

const CenteredView = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 0px 20px 0px 20px;
`;

const ModalView = styled.View`
  margin: 20px;
  background-color: white;
  border-radius: 20px;
  padding: 24px 35px 35px 35px;
  align-items: center;
  width: 100%;
`;

const HeaderText = styled.Text`
  font-size: 20px;
  font-family: ${typo.main.bold};
  text-align: center;
  margin: -10px 0px 15px;
`;

const ModalText = styled.Text`
  margin-bottom: 30px;
  text-align: center;
  font-size: 16px;
`;

const ButtonContainer = styled.View`
  width: 100%;
`;

const SkipText = styled.Text`
  margin-top: 20px;
  font-size: 16px;
  font-family: ${typo.main.bold};
  text-align: center;
`;

export const SdkLinKMessage = memo(() => {
  const [modalVisible, setModalVisible] = useState(false);
  const [stateAppId, setStateAppId] = useState<{
    appId?: string;
    rewardsUserId?: string;
  }>({});

  const dispatch = useAppDispatch();

  const { data, linkRewards } = useRewardsSdk({
    ...stateAppId,
    enabled: !!stateAppId.appId && !!stateAppId.rewardsUserId,
  });

  const shouldShow = async () => {
    const haveSeen = await getHaveSeenRewardsSdkMsg();
    const rewardsSdkData = await getRewardsSdkData();
    rewardsSdkData && setStateAppId(rewardsSdkData);
    if (!haveSeen && rewardsSdkData) {
      setModalVisible(true);
      removeRewardsSdkData();
      setHaveSeenRewardsSdkMsg();
    }
  };

  useEffect(() => {
    shouldShow();
  }, []);

  const hideModal = () => {
    dispatch(setIsFromOnboarding(false));
    setModalVisible(false);
  };

  const handleLink = async () => {
    if (data?.rewardsUserId) {
      try {
        const res: {
          success: boolean;
        } = await linkRewards(data.rewardsUserId);
        if (res.success) {
          toastSuccess(`Nice! You've linked ${data.description}.`);
          trackLinkSdk({
            rewardsUserId: data.rewardsUserId,
            appId: stateAppId.appId,
            gameIcon: data.iconUrl,
            gameId: data.rewardsAppId,
            gameName: data.name,
          });
          hideModal();
          return;
        }
        toastError('There was an issue linking your game. Please try again.');
      } catch (error) {
        console.log('Error linking rewards:', error);
      }
    }
  };

  return (
    <Modal visible={modalVisible && !!data?.name} transparent onRequestClose={hideModal}>
      <CenteredView>
        <ModalView>
          {data?.name && data?.iconUrl && (
            <GameIcons noTitles name={data?.name} iconUrl={data?.iconUrl} description={data?.description} />
          )}
          <HeaderText>Link your first game!</HeaderText>
          <ModalText>Link your account to easily withdraw your earnings to ZBD.</ModalText>
          <ButtonContainer>
            <Button type={PRIMARY_BUTTON} onPress={handleLink} label="Link game"></Button>
          </ButtonContainer>
          <Pressable
            testID={PUSH_NOTIFICATION_DENY_ID}
            accessibilityLabel={PUSH_NOTIFICATION_DENY_ID}
            onPress={hideModal}
          >
            <SkipText>No thanks</SkipText>
          </Pressable>
        </ModalView>
      </CenteredView>
    </Modal>
  );
});
