/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import styled from 'styled-components/native';

// Components
import { Button } from '../../components/atoms/buttons/button';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { AuthNavbar } from './auth-navbar';
import { StatementAccept } from '../../components/atoms/statement-accept';
import { SET_USER_GAMERTAG_ONBOARDING } from '../../constants/routes';
import { TopPadding } from '../../components/atoms/top-padding';

// Utils
import { unsetShowTerms } from '../../utils/terms';

// Constants
import { colors, spacing, typo } from '../../theme';
import { navigate } from '../../router/navigation-service';
import { fetchUser } from '../../actions/user';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const Wrapper = styled.View`
  flex: 1;
  background-color: ${colors.blackBlue};
`;

const InnerWrapper = styled.View`
  justify-content: center;
  padding: ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const Header = styled.Text`
  font-size: 32px;
  color: white;
  font-family: ${typo.main.whyteSuper};
  letter-spacing: 1px;
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

const Prompt = styled.Text`
  color: ${colors.lightGray5};
  font-family: ${typo.main.whyteRegular};
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

export const TermsScreen = () => {
  const dispatch = useAppDispatch();
  const [toggleCheckBox, setToggleCheckBox] = useState(false);

  const handleSubmit = async () => {
    unsetShowTerms();
    const user = await dispatch(fetchUser());
    user && navigate(SET_USER_GAMERTAG_ONBOARDING);
  };

  return (
    <ScreenWrapperContainer>
      <Wrapper>
        <AuthNavbar />
        <TopPadding />
        <InnerWrapper>
          <Header>SIGN UP</Header>
          <Prompt>Review and confirm</Prompt>
          <StatementAccept onChange={(c) => setToggleCheckBox(c)} />
          <Button text="Create Your Account" disabled={!toggleCheckBox} onPress={handleSubmit} />
        </InnerWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
