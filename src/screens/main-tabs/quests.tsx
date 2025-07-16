/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { memo } from 'react';

// Components
import { EarnTemplate } from './earn-template';

// Constants
import { EarnTab } from '../../constants/earn';
import { QUESTS_SCREEN_WRAPPER_ID } from '../../constants/tests';

type Props = {
  route: Record<string, any>;
  navigation: Record<string, any>;
};

const _Quests = memo((props: Props) => (
  <EarnTemplate {...props} tab={EarnTab.QUESTS} testId={QUESTS_SCREEN_WRAPPER_ID} />
));

_Quests.displayName = 'QuestsScreen';

export const QuestsTab = memo(_Quests);
