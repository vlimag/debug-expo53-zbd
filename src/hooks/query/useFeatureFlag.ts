import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';

// Utils
import { isToggleEnabledSmart } from '../../services/unleash';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

export const useFeatureFlag = ({ name, enabled }: { name: string; enabled?: boolean }) => {
  const userId = useSelector(selectAccountUserId);

  return useQuery({
    queryKey: [`${name}-feature-flag`, userId],
    queryFn: () => isToggleEnabledSmart(name),
    enabled,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};
