import React, { ReactNode } from 'react';
import styled from 'styled-components/native';

// Constants
import { MAGIC_BLUE_BUTTON } from '../../../constants/buttons';

// Components
import { AnimatedTouchable } from '../../animated-touchable';
import { Button } from '../button';

// Hooks
import { usePlaidCreateLinkToken } from '../../../hooks/query/plaid/usePlaidCreateLinkToken';

// Assets
import plaidLogo from '../../../assets/images/shopping/plaid.png';

const PlaidImage = styled.Image`
  margin-left: 10px;
  height: 22px;
  width: 58px;
`;

export const PlaidButton = ({ children }: { children?: ReactNode }) => {
  const { linkTokenCreated, createTokenIsLoading, openPlaid: onPressHandler } = usePlaidCreateLinkToken();

  if (children) {
    return <AnimatedTouchable onPress={onPressHandler}>{children}</AnimatedTouchable>;
  }

  return (
    <Button
      label="Connect with"
      onPress={onPressHandler}
      isLoading={createTokenIsLoading}
      isDisabled={!linkTokenCreated}
      type={MAGIC_BLUE_BUTTON}
      ImageRight={<PlaidImage source={plaidLogo} />}
    />
  );
};
