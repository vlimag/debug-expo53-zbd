/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';

// Utils
import { goBack } from '../../router/navigation-service';
import { saveToClipboard } from '../../utils/clipboard';
import { toastSuccess } from '../../utils/toast';

// Constants
import { ICONS } from '../../constants/icons';
import { PLATFORM_IOS } from '../../constants/platform';
import images from '../../theme/images';

// Redux
import { selectTheme } from '../../selectors/theme';
import { selectAccountUsername } from '../../selectors/account';
import { DepositSwitch } from '../../components/deposits/deposit-switch';
import { CancelFlow } from '../../components/deposits/deposit-cancel';
import { LnAddressGuide } from '../../components/deposits/ln-address-guide';
import { MyLnUrl } from '../../components/deposits/my-lnurl';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

const MyCodePanel = styled(ScreenWrapperContainer)`
  flex-direction: column;
  justify-content: space-between;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const LnAddressDeposit = () => {
  const username = useSelector(selectAccountUsername);
  const theme = useSelector(selectTheme);
  const [isPrimaryPanel, setIsPrimaryPanel] = useState<boolean>(true);
  useAndroidBackButton();
  const copyLnAddressToClipboard = useCallback(() => {
    saveToClipboard(`${username}@zbd.gg`);
    toastSuccess('Lightning Address copied to clipboard');
  }, []);
  useEffect(() => copyLnAddressToClipboard(), []);
  return (
    <ScreenWrapperContainer
      noBottom
      style={[
        {
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title={''}
        logo={images.lnAddress}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        customIOSBackAction={goBack}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelFlow : null}
      />
      <TopPadding />
      <MyCodePanel>
        <DepositSwitch
          rightButtonText="My QR Code"
          isPrimaryPanel={isPrimaryPanel}
          setIsPrimaryPanel={setIsPrimaryPanel}
        />
        {isPrimaryPanel ? <LnAddressGuide onCopyClicked={copyLnAddressToClipboard} /> : <MyLnUrl />}
      </MyCodePanel>
    </ScreenWrapperContainer>
  );
};
