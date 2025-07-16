import React from 'react';
import { Platform } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { TouchableOpacity } from 'react-native-gesture-handler';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { CashOutSummary } from '../components/cash-out/cashout-summary';

// Utils
import { truncate } from '../utils/string';
import { handlePartnerLogo } from '../utils/cash-out';
import { navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Redux
import { selectTheme } from '../selectors/theme';

// Constants
import { typo } from '../theme';
import { ICONS } from '../constants/icons';
import { HOME_ROUTE } from '../constants/routes';
import { PLATFORM_IOS } from '../constants/platform';
import { PREVIEW_CASHOUT_SCREEN_WRAPPER_ID } from '../constants/tests';
import { HUBDB_PROVIDER_LOGO } from '../constants/cash-out';

const CancelLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const wrapperStyles = {
  flex: 1,
  paddingHorizontal: 0,
};

type Props = {
  route: Record<string, any>;
};

export const PreviewCashoutScreen = ({ route }: Props) => {
  useAndroidBackButton();
  const theme = useSelector(selectTheme);
  const { params } = route;
  const { partner, selectedValue, invoice } = params || {};

  const navigateHome = () => navigate(HOME_ROUTE);

  const CancelCashout = () => (
    <TouchableOpacity onPress={navigateHome}>
      <CancelLabel>Cancel</CancelLabel>
    </TouchableOpacity>
  );

  const handleNavBarTitle: (...args: Array<any>) => any = (): string => {
    if (partner?.isCustom && !partner?.providerData?.values?.[HUBDB_PROVIDER_LOGO])
      return truncate(partner?.lnAddress, 20);
    return '';
  };

  const handleNavBarLogo: (...args: Array<any>) => any = (): string => {
    if ((partner && !partner?.isCustom) || partner?.providerData?.values?.[HUBDB_PROVIDER_LOGO])
      return handlePartnerLogo(partner);

    return '';
  };

  return (
    <ScreenWrapperContainer
      testID={PREVIEW_CASHOUT_SCREEN_WRAPPER_ID}
      noBottom
      style={[
        wrapperStyles,
        {
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title={handleNavBarTitle()}
        logo={handleNavBarLogo() || ''}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={navigateHome}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelCashout : null}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <CashOutSummary partner={partner} invoice={invoice} selectedValue={selectedValue} />
    </ScreenWrapperContainer>
  );
};
