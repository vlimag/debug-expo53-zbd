/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { SEEN_SYSTEM_NOTIFICATIONS } from '../constants/actions';
import type { Action } from '../types/redux';

export const setSystemNotificationsSeen = (): Action => ({
  type: SEEN_SYSTEM_NOTIFICATIONS,
  payload: {},
});
