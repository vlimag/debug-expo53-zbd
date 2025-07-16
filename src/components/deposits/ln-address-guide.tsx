/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { Button } from '../atoms/buttons/button';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { colors, typo, spacing, vars } from '../../theme';

// Redux
import { selectTheme } from '../../selectors/theme';
import { selectAccountUsername } from '../../selectors/account';

const MainWrapper = styled.View`
  flex: 1;
  align-items: center;
  padding: 0 ${spacing.base * 3}px ${spacing.base * 5}px;
`;

const Header = styled.Text`
  font-size: 25px;
  color: ${({ theme }) => theme.colors.defaultText};
  font-family: ${typo.main.whyteSuper};
  letter-spacing: 1px;
  text-transform: uppercase;
  text-align: center;
  margin-top: 20px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.defaultText};
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  margin-bottom: 20px;
`;

const InstructionsWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors?.myZbdCardBG};
  width: 100%;
  border-radius: 8px;
  padding: 20px 20px 0px 20px;
`;

const BulletWrapper = styled.View`
  margin-bottom: 25px;
`;

const NumberedCircle = styled.View`
  background-color: ${colors.offDark2};
  height: 25px;
  width: 25px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
`;

const NumberText = styled.Text`
  color: ${colors.white};
  font-size: 12px;
`;

const Bullet = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
`;

const BulletText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: 14px;
  flex: 1;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const DomainContainer = styled.View`
  background-color: ${colors?.offDark2};
  border-radius: ${vars.borderRadius}px;
  flex-direction: row;
  align-self: flex-start;
  align-items: center;
  padding: 3px 5px;
  margin: 10px auto 0;
`;

const NameTitle = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
  font-size: 12px;
  margin-right: 5px;
  color: ${colors?.white};
`;

const DomainLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteSuper};
  text-transform: uppercase;
  font-size: ${typo.size.nano}px;
  color: ${colors?.neutralBorderLight};
`;

const AtContainer = styled.View`
  background-color: ${colors.magicBlue};
  height: 14px;
  width: 14px;
  justify-content: center;
  align-items: center;
  border-radius: 30px;
  margin-right: 5px;
`;

const AtLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.nano}px;
  color: ${colors.white};
`;

const UserComponent = () => {
  const username = useSelector(selectAccountUsername);
  return (
    <DomainContainer>
      <NameTitle numberOfLines={1}>{username}</NameTitle>
      <AtContainer>
        <AtLabel>@</AtLabel>
      </AtContainer>
      <DomainLabel>ZBD.GG</DomainLabel>
    </DomainContainer>
  );
};

type Props = {
  onCopyClicked: () => void;
};

export const LnAddressGuide = ({ onCopyClicked }: Props) => {
  const theme = useSelector(selectTheme);
  const INSTRUCTIONS = [
    {
      text: 'Open Bitcoin wallet with Lightning Address support',
    },
    {
      text: 'Enter the wallet’s send/pay flow',
    },
    {
      text: 'Paste your Lightning Address in the “TO” box',
      component: () => <UserComponent />,
    },
    {
      text: 'Choose an amount and confirm the payment',
    },
  ];
  return (
    <MainWrapper>
      <Header>LIGHTNING ADDRESS</Header>
      <Description theme={theme}>Follow instructions below to Deposit</Description>
      <InstructionsWrapper $theme={theme}>
        {INSTRUCTIONS.map((point, index) => (
          <BulletWrapper key={index}>
            <Bullet>
              <NumberedCircle theme={theme}>
                <NumberText theme={theme}>{index + 1}</NumberText>
              </NumberedCircle>
              <BulletText $theme={theme}>{point.text}</BulletText>
            </Bullet>

            {point.component && point.component()}
          </BulletWrapper>
        ))}
      </InstructionsWrapper>
      <Button
        style={{
          marginTop: spacing.base * 3,
          width: '100%',
        }}
        text="Copy Lightning Address"
        onPress={onCopyClicked}
      />
    </MainWrapper>
  );
};
