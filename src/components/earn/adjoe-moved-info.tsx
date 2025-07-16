import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import moment from 'moment';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useTheme } from 'styled-components';

// Hooks
import { useAds } from '../../hooks/query/useAds';

// Constants
import { isAndroid } from '../../constants/is-platform';
import { ICONS, REMIX } from '../../constants/icons';
import { DARK_THEME } from '../../constants/themes';
import { colors, spacing, typo } from '../../theme';
import { ADJOE_TYPE } from '../../constants/earn';

// Utils
import { getShownAdjoeMoved, setShownAdjoeMoved } from '../../utils/earn';

// Selectors
import { selectAccountCreatedAt, selectAccountUserId } from '../../selectors/account';

// Components
import { Icon } from '../icon';

// Assets
import alertIcon from '../../assets/images/icons/alert.png';

const Wrapper = styled.View`
  border-radius: 57px;
  background-color: ${({ theme }) => (theme.type === DARK_THEME ? theme.colors.background7 : colors.white)};
  height: 48px;
  margin: 0px ${spacing.base * 3}px 10px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 0px 20px 0px 10px;
`;

const InnerWrapper = styled.View`
  flex-direction: row;
  gap: 10px;
  align-items: center;
`;

const Text = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.tiny}px;
`;

export const AdjoeMovedInfo = memo(() => {
  const theme = useTheme();
  const userId = useSelector(selectAccountUserId);
  const accountCreatedAt = useSelector(selectAccountCreatedAt);

  const { data: adsConfig } = useAds();
  const [shouldShow, setShouldShow] = useState(false);
  const [shownInfoBefore, setShownInfoBefore] = useState(null);

  const wasAdjoeMoved = useMemo(() => isAndroid && adsConfig && adsConfig.placement_earn_1 === ADJOE_TYPE, [adsConfig]);

  const userCreatedBefore21stOfAugust = useMemo(
    () => moment(accountCreatedAt).isBefore(1724198400000), // 21st of august in milliseconds
    [accountCreatedAt]
  );

  useEffect(() => {
    (async () => {
      if (userId) setShownInfoBefore(await getShownAdjoeMoved(userId));
    })();
  }, [userId]);

  useEffect(() => {
    if (wasAdjoeMoved && shownInfoBefore === false && userCreatedBefore21stOfAugust) setShouldShow(true);
  }, [wasAdjoeMoved, shownInfoBefore, userCreatedBefore21stOfAugust]);

  const handleClosePress = useCallback(async () => {
    setShouldShow(false);
    setShownAdjoeMoved(userId);
  }, [userId]);

  if (!shouldShow) return null;

  return (
    <Wrapper>
      <InnerWrapper>
        <FastImage
          style={{
            width: 25,
            height: 25,
          }}
          source={alertIcon}
        />
        <Text>Playtime has moved to the games tab</Text>
      </InnerWrapper>
      <TouchableOpacity onPress={handleClosePress}>
        <Icon
          name={ICONS.RMX_CLOSE}
          type={REMIX}
          color={theme.type === DARK_THEME ? colors.white : colors.black}
          size={18}
        />
      </TouchableOpacity>
    </Wrapper>
  );
});
