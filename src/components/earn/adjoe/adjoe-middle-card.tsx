import React, { memo } from 'react';
import { Platform } from 'react-native';
import styled from 'styled-components/native';

// Components
import { Button } from '../../atoms/button';
import { PlaceholderGames } from '../placeholder-games';

// Constants
import { colors } from '../../../theme';
import { ICONS, REMIX } from '../../../constants/icons';
import { isAndroid, isIOS } from '../../../constants/is-platform';
import { PLATFORM_IOS } from '../../../constants/platform';
import { PRIMARY_BUTTON } from '../../../constants/buttons';
import { ADJOE_TYPE } from '../../../constants/earn';

// Assets
import adjoe1 from '../../../assets/images/earn/adjoe/adjoe1.png';
import adjoe2 from '../../../assets/images/earn/adjoe/adjoe2.png';
import adjoe3 from '../../../assets/images/earn/adjoe/adjoe3.png';

// Hooks
import { useAdJoe } from './useAdjoe';
import { getOfferwallCtaButtonTestId } from '../../../utils/tests';

const HARDCODED_IMAGES_PLAYTIME = [adjoe1, adjoe2, adjoe3];

const ButtonContainer = styled.View`
  flex-direction: row;
`;

export const AdjoeMiddleCard = memo(() => {
  const { handleOnClick, shouldRenderPromo, promoData } = useAdJoe();

  return (
    <>
      {isAndroid && <PlaceholderGames images={HARDCODED_IMAGES_PLAYTIME} onPress={handleOnClick} />}
      <ButtonContainer>
        <Button
          testID={getOfferwallCtaButtonTestId({ offerwall: ADJOE_TYPE })}
          accessibilityLabel={getOfferwallCtaButtonTestId({ offerwall: ADJOE_TYPE })}
          type={PRIMARY_BUTTON}
          onPress={handleOnClick}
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
          label={isIOS ? 'See Challenges' : 'Play now'}
          labelStyles={{ color: promoData && isAndroid ? colors.black : colors.white }}
        />
      </ButtonContainer>
    </>
  );
});
