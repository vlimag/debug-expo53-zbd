import { useMutation } from 'react-query';
import { AxiosResponse } from 'axios';

// Services
import { postSocialInviteValidate } from '../../services/api';

// Utils
import { toastError, toastSuccess } from '../../utils/toast';

export const useInviteCode = () => {
  const { mutate: validateCode, isLoading: validateCodeIsLoading } = useMutation({
    mutationFn: (code: string) => {
      return postSocialInviteValidate(code);
    },
    onError: (error: { message: string }) => {
      toastError(error.message);
    },
    onSuccess: (result: AxiosResponse) => {
      if (result.data?.success) {
        toastSuccess('Successfully validated invite code');
      } else {
        toastError(result.data?.message || 'Something went wrong');
      }
    },
  });
  return {
    validateCode,
    validateCodeIsLoading,
  };
};
