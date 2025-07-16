/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { TouchableOpacity } from 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View, Text, Image } from 'react-native';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';

// Libraries
import images from '../../theme/images';
import { spacing, typo } from '../../theme';
import { Icon } from '../icon';

// Constants
import { FONT_AWESOME, ICONS, REMIX } from '../../constants/icons';
import { USER_PERM, WALLET_PERM, WALLET_SPEND_PERM } from '../../constants/oauth2';

// Types
import { LinkedGameProps } from '../../types/account-linking';

// TODO: Get Scope from game object
const scopes = [
  {
    key: USER_PERM,
    title: 'User Information',
    visible: false,
    permissions: [
      'Email',
      'Gamertag',
      'Profile Photo',
      'Bio',
      'Lightning Address',
      'Static Charge',
      'Verification Level',
      'Social URLs',
    ],
  },
  {
    key: WALLET_PERM,
    title: 'Wallet',
    visible: false,
    permissions: ['Wallet ID', 'Balance', 'Limits', 'Transaction History'],
  },
];
const GameImage = styled(Image)`
  width: 28px;
  height: 28px;
  border-radius: 200px;
  margin-bottom: ${spacing.base * 2}px;
`;

const GameDescription = styled(Text)`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Oauth2Title = styled(Text)`
  margin-bottom: ${spacing.base * 2}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const PermissionTitleWrapper = styled(View)`
  justify-content: center;
  margin-left: ${spacing.base * 1.5}px;
`;

const PermissionTitle = styled(Text)`
  flex: 1;
  opacity: 0.7;
  flex-direction: row;
  align-items: center;
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const ScopeTitleWrapper = styled(TouchableOpacity)`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: ${spacing.base * 4}px;
`;

const ScopeTitleLeftWrapper = styled(View)`
  flex-direction: row;
  align-items: center;
`;

const ScopeTitleImage = styled(Image)`
  height: 20px;
  width: 20px;
`;

const ScopeTitle = styled(Text)`
  margin-left: ${spacing.base}px;
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const PermissionWrapper = styled(View)`
  flex: 1;
  opacity: 0.7;
  margin-left: 7px;
  flex-direction: row;
  align-items: center;
  margin-top: ${spacing.base}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type Props = {
  theme: any;
  isOauth?: boolean;
  game: LinkedGameProps;
  availableScopes: string[];
};

const permissionItemIconStyle = {
  position: 'absolute',
  top: spacing.base,
  left: 0,
};

const PermissionItem = ({ permission }: { permission: string }) => {
  const theme = useTheme();
  return (
    <PermissionWrapper>
      <Icon
        style={permissionItemIconStyle}
        color={theme.colors.textPrimary}
        type={FONT_AWESOME}
        name={ICONS.CIRCLE}
        size={6}
      />
      <PermissionTitleWrapper>
        <PermissionTitle>{permission}</PermissionTitle>
      </PermissionTitleWrapper>
    </PermissionWrapper>
  );
};

export const Permissions = ({ theme, isOauth, game, availableScopes }: Props) => {
  const [permissions, setPermissions] = useState(scopes);

  useEffect(() => {
    if (isOauth) {
      const titles = scopes.map((scope) => scope.title);
      titles.forEach((title: string) => handleCollapse(title, true));
    }
  }, []);

  const handleCollapse = (title: string, initial?: boolean) => {
    const currentState = [...permissions];
    const newState = currentState.map((perm) => {
      // odd issues on linter
      const auxPerm = perm;
      if (auxPerm.title === title) auxPerm.visible = initial || !auxPerm.visible;
      return auxPerm;
    });
    setPermissions(newState);
  };

  const resolveImage = (title) => {
    if (title.toLowerCase().includes('user')) {
      return images.userInfoBrand;
    }

    if (title.includes('Wallet')) {
      return images.walletBrand;
    }
  };

  const handleFilterScopes = (scope) => availableScopes?.includes(scope.key);

  return (
    <>
      {isOauth && (
        <>
          <Oauth2Title theme={theme}>{`Pair your ZBD App with ${game.entityName || ''}`}</Oauth2Title>
        </>
      )}
      {game.entityImage && (
        <GameImage
          source={{
            uri: game.entityImage,
          }}
          resizeMode={'cover'}
        />
      )}
      <GameDescription theme={theme}>
        {`${game.entityName || ''} ${
          isOauth
            ? 'would like to access the following data related to your ZBD account:'
            : 'has access to the following data related to your ZBD account:'
        }`}
      </GameDescription>
      {game.rewardsAppId && (
        <>
          <ScopeTitleWrapper theme={theme}>
            <ScopeTitleLeftWrapper>
              <Icon name={ICONS.RMX_USER_3_FILL} type={REMIX} color={theme.colors.textPrimary} size={16} />
              <ScopeTitle theme={theme}>User Information</ScopeTitle>
            </ScopeTitleLeftWrapper>
          </ScopeTitleWrapper>
          <PermissionItem key={`sdk-user-scope`} permission={'Your ZBD gamertag to send you payments'} />
        </>
      )}
      {!game.rewardsAppId &&
        scopes.filter(handleFilterScopes).map((scope, index) => (
          <View key={index}>
            <ScopeTitleWrapper theme={theme} onPress={() => handleCollapse(scope.title)}>
              <ScopeTitleLeftWrapper>
                <ScopeTitleImage source={resolveImage(scope.title)} />
                <ScopeTitle theme={theme}>{scope.title}</ScopeTitle>
              </ScopeTitleLeftWrapper>
              <Icon size={20} name={ICONS.CHEVRON_DOWN} color={theme.colors.textPrimary} />
            </ScopeTitleWrapper>
            {scope.visible &&
              scope.permissions.map((perm, idx) => <PermissionItem key={`perm-${idx}`} permission={perm} />)}
            {scope.visible &&
              scope.title?.toLowerCase() === 'wallet' &&
              availableScopes.includes(WALLET_SPEND_PERM) && <PermissionItem permission={'Spend'} />}
          </View>
        ))}
    </>
  );
};
