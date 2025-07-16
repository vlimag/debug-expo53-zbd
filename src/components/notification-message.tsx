import React, { memo, useEffect, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Modal, Pressable } from 'react-native';
import styled from 'styled-components/native';

// Actions
import { fetchWallet } from '../actions/fetch-wallet';
import { setIsFromOnboarding } from '../actions/app-setting';

// Utils
import { getHasSeenInitialPnPrompt, setHasSeenInitialPnPrompt } from '../utils/notification';

// Services
import { localNotificationService } from '../services/notifications';
import { handleLocalOpenNotification } from '../services/notifications/notification-action-handler';

// Components
import { Button } from './atoms/button';

// Assets
import sparkleBitcoin from '../assets/images/sparkle-btc.png';

// Constants
import { typo } from '../theme';
import { PUSH_NOTIFICATION_DENY_ID } from '../constants/tests';
import { PRIMARY_BUTTON } from '../constants/buttons';

// Hooks
import { useAppDispatch } from '../hooks/redux';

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
  padding: 40px 35px 35px 35px;
  align-items: center;
  width: 100%;
`;

const HeaderText = styled.Text`
  font-size: 20px;
  font-family: ${typo.main.bold};
  text-align: center;
  margin: 15px 0px;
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

export const NotificationMessage = memo(() => {
  const [modalVisible, setModalVisible] = useState(false);
  const dispatch = useAppDispatch();

  const shouldShow = async () => {
    const shownBefore = await getHasSeenInitialPnPrompt();
    const hasAsked = !shownBefore && (await localNotificationService.hasAskedForPermissions());

    if (!shownBefore && !hasAsked) {
      setTimeout(() => {
        dispatch(fetchWallet());
        setModalVisible(true);
      }, 1000);
    }

    if (!hasAsked) handleEnable();
  };

  useEffect(() => {
    shouldShow();
  }, []);

  const hideModal = () => {
    setHasSeenInitialPnPrompt();
    dispatch(setIsFromOnboarding(false));
    setModalVisible(false);
  };

  const handleEnable = async () => {
    await localNotificationService.configure({
      onOpenNotification: handleLocalOpenNotification,
      onRequested: () => {
        hideModal();
      },
    });
    dispatch(setIsFromOnboarding(false));
    setHasSeenInitialPnPrompt();
  };

  return (
    <Modal visible={modalVisible} transparent onRequestClose={() => setModalVisible(!modalVisible)}>
      <CenteredView>
        <ModalView>
          <FastImage
            source={sparkleBitcoin}
            style={{
              height: 93,
              width: 130,
            }}
          />
          <HeaderText>Enable push notifications!</HeaderText>
          <ModalText>Don’t miss out on rewards and events powered by ZBD!</ModalText>
          <ButtonContainer>
            <Button type={PRIMARY_BUTTON} onPress={handleEnable} label="Enable"></Button>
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
