import React, { memo } from 'react';
import styled from 'styled-components/native';
import { capitalize } from 'lodash';
import { useSelector } from 'react-redux';

// Components
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { colors } from '../../theme';
import { version } from '../../../package.json';
import { isPreviewApp, isProd, isProdApp, isQaApp, localEnv, prodEnv, ZBD_ENV } from '../../config/env';

// Selectors
import { selectWalletStatus } from '../../selectors/wallet';
import { useScreen } from '../../hooks/useScreen';

const DevEnvWrapper = styled.View<{ $screenWidth: number }>`
  position: absolute;
  width: ${({ $screenWidth }) => $screenWidth || 0}px;
  height: 100px;
  padding-top: 30px;
  justify-content: center;
  align-items: center;
  z-index: 999;
`;

// Rendering App variant and environment for non-production environments
// So that it gets easier to QA / Debug etc..
// Rendering isProdApp as in local we might be working in prod app
export const RenderDevEnv = memo(({ isAuthScreen }: { isAuthScreen?: boolean }) => {
  const walletStatus = useSelector(selectWalletStatus);
  const appVariant = (() => {
    if (isProdApp) return 'Prod App';
    if (isPreviewApp) return 'Preview App';
    if (isQaApp) return 'QA App';
    return 'Dev App';
  })();

  const apiEnv = __DEV__ ? localEnv : prodEnv;
  const environment = apiEnv === ZBD_ENV.API ? 'Production' : capitalize(apiEnv);
  const { screenWidth } = useScreen();

  const textColor = isAuthScreen ? colors.white : null;

  if (isProd && isProdApp && !__DEV__) return null;
  return (
    <DevEnvWrapper $screenWidth={screenWidth} pointerEvents="none">
      <PrimaryLabel $color={textColor} $fontSize={9}>
        App Variant: {appVariant}
      </PrimaryLabel>
      <PrimaryLabel $color={textColor} $fontSize={9}>
        Environment: {environment}
      </PrimaryLabel>
      <PrimaryLabel $color={textColor} $fontSize={9}>
        Version: {version}
      </PrimaryLabel>
      {walletStatus && (
        <PrimaryLabel $color={textColor} $fontSize={9}>
          Wallet Status: {walletStatus}
        </PrimaryLabel>
      )}
    </DevEnvWrapper>
  );
});
