import React, { memo } from 'react';
import Animated, { FadeIn } from 'react-native-reanimated';
import styled, { useTheme } from 'styled-components/native';

// Components
import { PrimaryLabel } from '../styled-atoms/styled';
import { Icon } from '../../icon';

// Utils
import { navigate } from '../../../router/navigation-service';

// Constants
import { LEGAL_DISCLOSURE_ROUTE } from '../../../constants/routes';
import { CONFIG_ENV } from '../../../config/env';
import { ICONS, REMIX } from '../../../constants/icons';
import { spacing, typo } from '../../../theme';

// Hooks
import { useGetHubDbData } from '../../../hooks/useHubDBTableData';

const DisclosureBtnContainer = styled(Animated.View)`
  width: 100%;
  padding: ${spacing.base * 2}px;
  align-items: center;
  margin-top: -${spacing.base * 2}px;
`;

const DisclosureBtn = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const DisclosureLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.small}px;
`;

// Data is hubDB structure
const disclosureOnPress = (data: any) => navigate(LEGAL_DISCLOSURE_ROUTE, { disclosure: data?.[0] });

export const MemoizedDisclosure = memo(() => {
  const { data, isLoading, error } = useGetHubDbData(CONFIG_ENV.HB_LEGAL_DISCLOSURES);
  const shouldRender = () => !isLoading && !error && data;
  const theme = useTheme();
  return (
    shouldRender && (
      <DisclosureBtnContainer entering={FadeIn}>
        <DisclosureBtn onPress={() => disclosureOnPress(data)}>
          <DisclosureLabel>Legal Disclosures</DisclosureLabel>
          <Icon name={ICONS.RMX_ARROW_RIGHT} type={REMIX} size={18} color={theme.colors.textPrimary} />
        </DisclosureBtn>
      </DisclosureBtnContainer>
    )
  );
});
