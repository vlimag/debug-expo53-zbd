import React, { memo, useCallback } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Selectors
import { selectAccountUserId } from '../../../selectors/account';

// Utils
import { launchRevu } from '../../../utils/earn';

// Constants
import { colors, spacing } from '../../../theme';
import { MAGIC_BLUE_BUTTON } from '../../../constants/buttons';
import { ICONS, REMIX } from '../../../constants/icons';

// Components
import { Button } from '../../atoms/button';

const ButtonContainer = styled.View`
  flex-direction: row;
`;

export const RevuMiddleCard = memo(() => {
  const userId = useSelector(selectAccountUserId);

  const onClickRevu = useCallback(() => launchRevu(userId), [userId]);

  return (
    <>
      <ButtonContainer>
        <Button
          type={MAGIC_BLUE_BUTTON}
          onPress={onClickRevu}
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
