import React, { memo, useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { Linking } from 'react-native';

// Services
import { isToggleEnabled } from '../../../services/unleash';

// Constants
import { colors, spacing } from '../../../theme';
import { ICONS, REMIX } from '../../../constants/icons';
import { MAGIC_BLUE_BUTTON } from '../../../constants/buttons';
import { isAndroid } from '../../../constants/is-platform';
import { QUESTS_ROUTE } from '../../../constants/routes';
import { ZBD_WEB } from '../../../constants/app-links';

// Components
import { Button } from '../../atoms/button';

// Utils
import { navigate } from '../../../router/navigation-service';

const ButtonContainer = styled.View`
  flex-direction: row;
`;

export const ZbdOffersMiddleCard = memo(() => {
  const [isNative, setIsNative] = useState<boolean>(false);

  const checkToggle = useCallback(async () => {
    const toggleEnabled = await isToggleEnabled('feature_native_quests');
    if (toggleEnabled) setIsNative(true && isAndroid);
  }, []);

  useEffect(() => {
    checkToggle();
  }, [checkToggle]);

  const onClick = useCallback(() => {
    if (!isNative) {
      Linking.openURL(`${ZBD_WEB}/quests`);
      return;
    }
    navigate(QUESTS_ROUTE);
  }, [isNative]);

  return (
    <>
      <ButtonContainer>
        <Button
          type={MAGIC_BLUE_BUTTON}
          onPress={onClick}
          wrapperStyles={{ marginTop: spacing.base * 2 }}
          label="All Quests"
          labelStyles={{ color: colors.white }}
          icon={ICONS.RMX_SHARE}
          iconRight
          iconColor={colors.white}
          iconSize={16}
          iconPadding={5}
          iconType={REMIX}
        />
      </ButtonContainer>
    </>
  );
});
