/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

export const OffersActivityTabNames = {
  EARN_GAMES: 'Earn + Games',
};

export enum OffersActivityModalEnum {
  REJECTED = 'rejected',
  PENDING = 'pending',
  REVIEW = 'review',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum OffersActivityStatusEnum {
  PAID = 'paid',
  PENDING = 'pending',
  REJECTED = 'rejected',
  REVIEW = 'review',
  PENDING_VERIFICATION = 'pending_verification',
}

export const OFFERS_ACTIVITY_STATUS_MAP = {
  [OffersActivityStatusEnum.PAID]: 'Paid',
  [OffersActivityStatusEnum.PENDING]: 'Pending',
  [OffersActivityStatusEnum.PENDING_VERIFICATION]: 'Pending',
  [OffersActivityStatusEnum.REJECTED]: 'Rejected',
  [OffersActivityStatusEnum.REVIEW]: 'Review',
};
