import AsyncStorage from '@react-native-async-storage/async-storage';

export const TRACK_USAGE_SHOW_AMOUNT = '@usage-show-amount';

export const getTrackUsageShowAmount = async () => {
  const currentValue = await AsyncStorage.getItem(TRACK_USAGE_SHOW_AMOUNT);
  let value = 1;
  if (currentValue !== null) value = parseInt(currentValue, 10);
  return value;
};

export const showTrackUsageModal = async () => {
  const currentValue = await getTrackUsageShowAmount();
  switch (currentValue) {
    case 2:
      return true;
    case 5:
      return true;
    case 10:
      return true;
    case 15:
      return true;
    case 20:
      return true;
    case 30:
      return true;
    case 40:
      return true;
    case 50:
      return true;
    default:
      return false;
  }
};
