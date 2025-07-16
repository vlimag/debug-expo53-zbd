/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

/* eslint import/no-unresolved: [2, { ignore: ['@env$'] }] */
import React, { memo } from 'react';

// Components
import { EarnTemplate } from './earn-template';

// Constants
import { EarnTab } from '../../constants/earn';
import { GAMING_SCREEN_WRAPPER_ID } from '../../constants/tests';

type Props = {
  route: Record<string, any>;
  navigation: Record<string, any>;
};

const _Games = memo((props: Props) => (
  <EarnTemplate {...props} tab={EarnTab.GAMES} testId={GAMING_SCREEN_WRAPPER_ID} />
));

_Games.displayName = 'GamesScreen';

export const Games = memo(_Games);
