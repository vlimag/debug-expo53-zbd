import { useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { useSelector } from 'react-redux';
import { AxiosResponse } from 'axios';

// Utils
import { toastError } from '../../utils/toast';

// Services
import { getPromptsConfig, postAppReview } from '../../services/api';
import CacheService from '../../services/cache';

// Constants
import { PROMPTS_QUERY } from '../../constants/queries';
import { GENERIC_TOAST_ERROR_MESSAGE } from '../../constants/messages';
import { PROMPTS_CACHE_KEY } from '../../constants/cache';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

// Types
import { PromptConfigResponse } from '../../types/prompts';

interface PostAppReview {
  rating?: number;
  ctaClick: string;
}

export const usePromptConfig = () => {
  const userId = useSelector(selectAccountUserId);
  const [rated, setRated] = useState(false);

  const fetchPromptsHandler = async (): Promise<AxiosResponse<PromptConfigResponse> | { data: any }> => {
    const shouldRefetch = await CacheService.isOlderThanDays(PROMPTS_CACHE_KEY, 2);
    const cachedValue: PromptConfigResponse = await CacheService.getValue(PROMPTS_CACHE_KEY);
    if (!shouldRefetch && cachedValue) return cachedValue; // Return empty object
    const response = await getPromptsConfig();
    if (response?.data?.success) {
      // We don't need to validate the value, just storing
      // timestamp to avoid unnecessary requests
      CacheService.setValue(PROMPTS_CACHE_KEY, response);
      return response;
    }
  };

  const { data } = useQuery({
    queryKey: [PROMPTS_QUERY],
    queryFn: fetchPromptsHandler,
    retry: false,
    enabled: Boolean(userId),
  });

  const mutation = useMutation(
    (appReview: PostAppReview) => {
      CacheService.invalidateCache(PROMPTS_CACHE_KEY);
      return postAppReview(appReview);
    },
    {
      onError: () => toastError(GENERIC_TOAST_ERROR_MESSAGE),
    }
  );

  return { ratePrompt: !rated && data?.data?.data?.ratePrompt?.show, savePostReview: mutation.mutate, setRated };
};
