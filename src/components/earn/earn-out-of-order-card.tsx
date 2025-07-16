import React, { memo, useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// Components
import { OutOfOrderCard } from './out-of-order-card';

// Utils
import { getCanRetryFingerprint } from '../../utils/fingerprint';
import { formatRemainingTime } from '../../utils/datetime';

// Constants
import { TIMER_LESS_THAN_A_MINUTE, TIME_ENDED_MESSAGE } from '../../constants/messages';

// Selectors
import { selectFingerpringData } from '../../selectors/fingerprint';

type Props = {
  onRetry: (canRetryFingerprint: boolean) => void;
};

/**
 * if the user must retry fingerprint then the component determines whether the user
 * can retry it depending on the last number of tries. If they can't retry then we
 * show hong long they have to wait until they can try again.
 *
 * @remarks
 * because we may show this component in 2 different screens (earn ios/android, games ios)
 * it is possible for the countdown to show different values momentarily in each screen, given
 * it updates the time left every 10 seconds and both cards will be out of sync (can't mount both
 * screens simultaneously.)
 */
export const EarnOutOfOrderCard = memo(({ onRetry }: Props) => {
  const { mustRetryFingerprint, retryingFingerprint } = useSelector(selectFingerpringData);

  const [fingerprintData, setFingerpringData] = useState<{
    canRetry: boolean | null;
    endDate: Date | null;
  }>({
    canRetry: false,
    endDate: null,
  });

  const [timeLeft, setTimeleft] = useState<null | string>(null);

  const handleTimeleft = useCallback(async () => {
    const time = formatRemainingTime({
      targetDate: fingerprintData.endDate,
      returnTimeOnly: true,
    });
    // no point in having a seconds countdown here so once the second to last min ends the user can retry
    if (time === TIME_ENDED_MESSAGE || time === TIMER_LESS_THAN_A_MINUTE) {
      setTimeleft(null);
      setFingerpringData({ canRetry: true, endDate: null });
    } else setTimeleft(time);
  }, [fingerprintData.endDate]);

  useEffect(() => {
    let timeout = null;
    if (fingerprintData.endDate) {
      handleTimeleft();
      timeout = setInterval(() => {
        handleTimeleft();
        // update time every 10 seconds
      }, 10000);
    }

    return () => clearTimeout(timeout);
  }, [fingerprintData.endDate]);

  const checkFingerprintData = useCallback(async () => {
    const [canRetry, lastRetryTimestamp] = await getCanRetryFingerprint();
    setFingerpringData({ canRetry, endDate: canRetry ? null : new Date(lastRetryTimestamp + 86_400_000) }); // 24 hours in miliseconds
  }, []);

  useEffect(() => {
    /**
     * call this whenever retryingFingerprint changed
     * means number of tries went up so recalculate if user can try again
     */
    if (!retryingFingerprint && mustRetryFingerprint) {
      checkFingerprintData();
    }
    // if the user must not retry they can just hit the button to hit adsconfig again
    if (!mustRetryFingerprint) setFingerpringData({ canRetry: true, endDate: null });
  }, [retryingFingerprint, mustRetryFingerprint]);

  return (
    <OutOfOrderCard
      isDisabled={!fingerprintData.canRetry || fingerprintData.canRetry === null}
      description="If you are on VPN, please disable your VPN and click Try Again."
      title="Earn is currently out of order"
      btnOnPress={() => onRetry(fingerprintData.canRetry)}
      btnLabel={timeLeft && !fingerprintData.canRetry ? `Try again in ${timeLeft}` : 'Try Again'}
      btnLoading={retryingFingerprint || fingerprintData.canRetry === null}
    />
  );
});
