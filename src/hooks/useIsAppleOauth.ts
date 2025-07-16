import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { APPLE_TYPE } from '../constants/auth';
import { retrieveLastLogin } from '../utils/last-login';
import { selectAccountUserId } from '../selectors/account';

export const useIsAppleOauth = () => {
  const [isAppleOauth, setIsAppleOauth] = useState(false);
  const userId = useSelector(selectAccountUserId);

  const handleOauth = async () => {
    const loginMethod = await retrieveLastLogin();
    const appleOauth = loginMethod === APPLE_TYPE;
    if (appleOauth) setIsAppleOauth(true);
  };

  useEffect(() => {
    handleOauth();
  }, [userId]);

  return isAppleOauth;
};
