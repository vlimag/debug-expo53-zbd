import React, { memo } from 'react';
import { Platform } from 'react-native';
import styled from 'styled-components/native';

// Components
import { Button } from '../../atoms/button';

// Constants
import { colors } from '../../../theme';
import { ICONS, REMIX } from '../../../constants/icons';
import { isAndroid } from '../../../constants/is-platform';
import { PLATFORM_IOS } from '../../../constants/platform';
import { PRIMARY_BUTTON } from '../../../constants/buttons';
import { ADJOE_NON_GAMING_TYPE } from '../../../constants/earn';

// Hooks
import { useAdJoe } from './useAdjoe';

// Utils
import { getOfferwallCtaButtonTestId } from '../../../utils/tests';

const ButtonContainer = styled.View`
  flex-direction: row;
`;

export const AdjoeAppBuffetMiddleCard = memo(() => {
  const { handleOnClick, shouldRenderPromo, promoData } = useAdJoe();

  return (
    <>
      <ButtonContainer>
        <Button
          testID={getOfferwallCtaButtonTestId({ offerwall: ADJOE_NON_GAMING_TYPE })}
          accessibilityLabel={getOfferwallCtaButtonTestId({ offerwall: ADJOE_NON_GAMING_TYPE })}
          type={PRIMARY_BUTTON}
          onPress={() => handleOnClick({ isGaming: false })}
          wrapperStyles={{
            backgroundColor: promoData && shouldRenderPromo && isAndroid ? colors.lime : colors.magicBlue,
            flex: 1,
            marginTop: isAndroid ? 30 : 20,
            marginBottom: isAndroid ? 10 : 0,
          }}
          icon={Platform.OS === PLATFORM_IOS ? ICONS.RMX_SHARE : undefined}
          iconRight
          iconColor={promoData && isAndroid ? colors.black : colors.white}
          iconSize={16}
          iconPadding={5}
          iconType={REMIX}
          label="Find an app"
          labelStyles={{ color: promoData && isAndroid ? colors.black : colors.white }}
        />
      </ButtonContainer>
    </>
  );
});
