/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Hooks
import { useMemo } from 'react';
import { useAds } from './query/useAds';

export const usePromptIdVerification = () => {
  const { data: ads, isLoading: isLoadingAds } = useAds();

  const promptIdVerification = useMemo(() => ads?.prompt_id_verification, [ads]);

  return {
    promptIdVerification,
    isLoading: isLoadingAds,
  };
};
