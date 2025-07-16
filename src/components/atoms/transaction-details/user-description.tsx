import React from 'react';
import styled from 'styled-components/native';

// Components
import { PrimaryLabel } from '../styled-atoms/styled';

// Constants
import { typo } from '../../../theme';

const OutterUsernameWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const UsernameWrapper = styled.View`
  display: flex;
  flex-flow: column;
`;

const UserImg = styled.Image`
  height: 40px;
  width: 40px;
  border-radius: 40px;
  margin-right: 12px;
`;

const NameLabel = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
`;

const PurpleCircleContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.nostrPupleCircleBg};
  color: ${({ theme }) => theme.colors.nostrPurpleCircleColor};
  border-radius: 200px;
  width: 14px;
  height: 14px;
  justify-content: center;
  align-items: center;
`;

const PurpleCircle = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.nostrPurpleCircleColor};
  font-size: ${({ fontSize }) => fontSize}px;
  text-align: center;
  margin-top: -1px;
  font-family: ${typo.main.whyteBold};
`;

const ZBDLabelContainer = styled.View`
  display: flex;
  flex-flow: row;
  align-items: center;
`;

const ZBDlabel = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.nostrZBDLabelColor};
  font-size: ${typo.size.nano}px;
  font-family: ${typo.main.whyteSuper};
  text-transform: uppercase;
  margin-left: 3px;
`;

export const UserDesc = ({
  username,
  domain,
  image,
  hideDomain,
}: {
  username: string;
  domain?: string;
  image?: { uri: string } | string;
  clickable?: boolean;
  hideDomain?: boolean;
}) => (
  <OutterUsernameWrapper>
    {!!image && <UserImg source={image} />}
    <UsernameWrapper>
      <NameLabel>{username}</NameLabel>
      {!hideDomain && (
        <ZBDLabelContainer>
          <PurpleCircleContainer size={14}>
            <PurpleCircle fontSize={9}>@</PurpleCircle>
          </PurpleCircleContainer>
          <ZBDlabel>{domain || 'zbd.gg'}</ZBDlabel>
        </ZBDLabelContainer>
      )}
    </UsernameWrapper>
  </OutterUsernameWrapper>
);
