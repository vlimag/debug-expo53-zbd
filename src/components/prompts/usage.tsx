import React, { useEffect, useState } from 'react';
import { Modal, Pressable } from 'react-native';
import styled from 'styled-components/native';
import { showUsageAccessSettings } from '@brighthustle/react-native-usage-stats-manager';

// Components
import { Button } from '../atoms/buttons/button';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { colors, typo } from '../../theme';
import { USAGE_PROMPT, USAGE_PROMPT_SKIP } from '../../constants/tests';

// Contexts
import { usePromptContext } from '../../contexts/prompts';

// Services
import { appsflyerManager } from '../../services/appsflyer';

// Store
import { store } from '../../store';

// Assets
import sparkleBitcoin from '../../assets/images/earn/sparkle-btc-orange.png';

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
  line-height: 32px;
  text-align: center;
  margin: 0px 0px 10px 0px;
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

const ModalImage = styled.Image`
  height: 110px;
  width: 116px;
  margin-bottom: 20px;
`;

export const UsagePrompt = ({ show }: { show: boolean }) => {
  const [modalVisible, setModalVisible] = useState<boolean>(show);
  const { closePrompt } = usePromptContext();

  useEffect(() => {
    setModalVisible(show);
  }, [show]);

  const handleActivate = () => {
    showUsageAccessSettings('');
    setTimeout(() => {
      appsflyerManager.init(store, true).then(() => {
        __DEV__ && console.log('Attempted to re-fetch AppsFlyer data after permission change.');
      });
      closePrompt();
    }, 300);
  };

  const handleSkip = () => {
    closePrompt();
  };

  return (
    <Modal visible={modalVisible} transparent onRequestClose={() => setModalVisible(!modalVisible)}>
      <CenteredView>
        <ModalView>
          <ModalImage source={sparkleBitcoin} />
          <HeaderText testID={USAGE_PROMPT}>Want more games and more sats?</HeaderText>
          <ModalText>
            Enable usage access in your settings and get access to more great Playtime games with even more rewards!
          </ModalText>
          <ButtonContainer>
            <StyledButton textColor={colors.black} onPress={handleActivate} text="Activate Now" />
          </ButtonContainer>
          <Pressable testID={USAGE_PROMPT_SKIP} accessibilityLabel={USAGE_PROMPT_SKIP} onPress={handleSkip}>
            <SkipText>Skip</SkipText>
          </Pressable>
        </ModalView>
      </CenteredView>
    </Modal>
  );
};
