import { useSelector } from 'react-redux';

// Constants
import { VerificationState } from '../constants/id-verification';

// Selectors
import { selectIdVerified } from '../selectors/account';
import { selectIdVerification } from '../selectors/id-verification';

export const useIsIdVerified = () => {
  const { status: verificationStatus } = useSelector(selectIdVerification);
  const idVerified = useSelector(selectIdVerified);

  const userIdVerified = verificationStatus === VerificationState.Approved || idVerified;

  return userIdVerified;
};
