/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

/* eslint import/no-unresolved: [2, { ignore: ['@env$'] }] */
import React from 'react';

// Components
import { EarnTemplate } from './earn-template';

// Constants
import { EarnTab } from '../../constants/earn';
import { EARN_SCREEN_WRAPPER } from '../../../e2e/test/constants';

type Props = {
  route: Record<string, any>;
  navigation: Record<string, any>;
};

export const EarnScreen = (props: Props) => <EarnTemplate {...props} tab={EarnTab.EARN} testId={EARN_SCREEN_WRAPPER} />;
