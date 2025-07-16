import { useMutation } from 'react-query';

// Utils
import { toastError, toastSuccess } from '../../../utils/toast';
import { closeBottomSheet } from '../../../utils/in-app-bottom-sheet';
import { zebe } from '../../../utils/zebe';

// Services
import { postPlaidUnlinkAccount } from '../../../services/api';

// Hooks
import { useAppDispatch } from '../../redux';

// Actions
import { fetchPlaidLinkedAccounts } from '../../../actions/plaid';

export const usePlaidUnlinkAccount = ({ accessTokenId }: { accessTokenId: string }) => {
  const dispatch = useAppDispatch();
  const {
    mutate: unlink,
    data,
    error,
    isLoading,
  } = useMutation(async () => {
    try {
      const [error, response] = await zebe(postPlaidUnlinkAccount({ accessTokenId }));
      if (!response?.data || error) throw new Error('Invalid response');
      if (response?.data?.success) {
        toastSuccess('Succesfully unlinked account');
        dispatch(fetchPlaidLinkedAccounts());
        closeBottomSheet();
        return true;
      }
      return false;
    } catch (err) {
      console.log('err', err);
      toastError('Error unlinking plaid account');
      return false;
    }
  });

  return { data, unlink, error, isLoading };
};
