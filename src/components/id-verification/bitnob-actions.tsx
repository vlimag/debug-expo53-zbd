import React from 'react';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { Button } from '../atoms/button';

// Redux
import { clearBottomSheet } from '../../actions/in-app-bottom-sheet';
import { selectLinkedAccounts } from '../../selectors/linked-accounts';
// Router
import { navigate } from '../../router/navigation-service';

// Constants
import { spacing, typo } from '../../theme';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { LINKING_PARTNER_ROUTE, PERSONAL_SETTINGS_ROUTE } from '../../constants/routes';
import { BITNOB_TYPE } from '../../constants/account-linking';
import { RESIZE_CONTAIN } from '../../constants/image';
import images from '../../theme/images';
import { HUBDB_PLATFORM_LA_TYPE } from '../../constants/cash-out';
import { useAppDispatch } from '../../hooks/redux';

const IDVerificationBox = styled.View`
  margin-bottom: 40px;
  margin-top: -20px;
`;

const OrContainer = styled.View`
  border-bottom-color: ${({ theme }) => theme.colors.neutralText};
  border-bottom-width: 1px;
  width: 100%;
  z-index: 1;
`;

const OrContainer2 = styled.View`
  z-index: 2;
  width: 100%;
  align-items: center;
  margin-top: ${spacing.base}px;
  margin-bottom: -20px;
`;

const InnerOrContainer = styled.View`
  padding: 10px;
  background-color: ${({ theme, $orBG }) => $orBG || theme.colors.background};
`;

const PassbaseContainer = styled.TouchableOpacity`
  width: 100%;
  flex-direction: row;
  padding: ${spacing.base}px;
  justify-content: center;
  align-items: center;
  margin-top: ${spacing.base * 2}px;
`;

const PassbaseLabel = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
`;

const OrLabel = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteSuper};
`;

const BitnobLogo = styled(FastImage)`
  height: 20px;
  width: 20px;
  margin-right: ${spacing.base}px;
`;

type Props = {
  hidePassbase?: Boolean;
  orBG?: string;
  wrapperStyles?: Record<string, any>;
};

export const BitnobActions = ({ hidePassbase, orBG, wrapperStyles = {} }: Props) => {
  const dispatch = useAppDispatch();
  const linkedAccounts = useSelector(selectLinkedAccounts);

  const handleNavigate = () => {
    navigate(LINKING_PARTNER_ROUTE, {
      partner: linkedAccounts.suggestedPartnersTable.find(
        (partner) => partner.values?.[HUBDB_PLATFORM_LA_TYPE] === BITNOB_TYPE
      ),
      isLinked: linkedAccounts.userLinkedAddresses.some((el) => el.type === BITNOB_TYPE),
      isBitnob: true,
    });
    dispatch(clearBottomSheet());
  };

  return (
    <IDVerificationBox style={wrapperStyles}>
      <Button
        onPress={handleNavigate}
        customLeftIcon={() => <BitnobLogo resizeMode={RESIZE_CONTAIN} source={images.bitnob} />}
        wrapperStyles={{
          marginTop: spacing.base * 3,
        }}
        type={PRIMARY_BUTTON}
        label="Verify Using Bitnob"
      />
      <OrContainer2>
        <InnerOrContainer $orBG={orBG}>
          <OrLabel>OR</OrLabel>
        </InnerOrContainer>
      </OrContainer2>
      <OrContainer />
      {!hidePassbase && (
        <PassbaseContainer
          onPress={() => {
            dispatch(clearBottomSheet());
            navigate(PERSONAL_SETTINGS_ROUTE);
          }}
        >
          <PassbaseLabel>Verify Using Onfido</PassbaseLabel>
        </PassbaseContainer>
      )}
    </IDVerificationBox>
  );
};
