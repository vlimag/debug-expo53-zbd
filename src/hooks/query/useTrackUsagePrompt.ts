import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

// Constants
import { PLATFORM_IOS } from '../../constants/platform';

// Utils
import { getTrackUsageShowAmount, showTrackUsageModal, TRACK_USAGE_SHOW_AMOUNT } from '../../utils/track-usage';

let checkForPermission;
if (Platform.OS !== PLATFORM_IOS) {
  checkForPermission = require('@brighthustle/react-native-usage-stats-manager').checkForPermission;
}

export const useTrackUsagePrompt = () => {
  if (Platform.OS === PLATFORM_IOS || !checkForPermission)
    return {
      usagePrompt: false,
      incrementTrackUsageShowAmount: () => {},
    };
  const [usageTrackingEnabled, setUsageTrackingEnabled] = useState(false);
  const [showUsageTrackingModal, setShowUsageTrackingModal] = useState(true);
  const [trackUsageShowAmount, setTrackUsageShowAmount] = useState(0);

  useFocusEffect(() => {
    checkAppUsagePermissionAndSchedule();
  });

  useEffect(() => {
    const updateModalState = async () => {
      const showModal = await showTrackUsageModal();
      setShowUsageTrackingModal(showModal);
    };
    updateModalState();
  }, [trackUsageShowAmount]);

  const checkAppUsagePermissionAndSchedule = async () => {
    const usagePermission = await checkForPermission();
    setUsageTrackingEnabled(usagePermission);
    const currentSchedule = await getTrackUsageShowAmount();
    setTrackUsageShowAmount(currentSchedule);
  };

  const incrementTrackUsageShowAmount = async () => {
    const newValue = trackUsageShowAmount + 1;
    await AsyncStorage.setItem(TRACK_USAGE_SHOW_AMOUNT, newValue.toString());
    setTrackUsageShowAmount(newValue);
  };

  return {
    usagePrompt: !usageTrackingEnabled && showUsageTrackingModal,
    incrementTrackUsageShowAmount,
  };
};
