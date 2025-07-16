/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// eslint-disable-next-line import/no-mutable-exports
export let inAppBottomSheetRef;

export const setTopLevelBottomSheet = (bottomSheetRef: any) => {
  inAppBottomSheetRef = bottomSheetRef;
};

export const closeBottomSheet = () => inAppBottomSheetRef?.close?.();
