import AsyncStorage from '@react-native-async-storage/async-storage';
import { DisclosureType, SignUpDisclosureIds } from '../types/compliance';

const EU_TERMS_DECLINED_KEY = 'eu_terms_declined';

export const filterAuthDisclosures = (disclosures: DisclosureType[]) =>
  disclosures?.filter((disclosure) => {
    return (
      disclosure.type_id === SignUpDisclosureIds.PrivacyPolicy ||
      disclosure.type_id === SignUpDisclosureIds.TermsOfService
    );
  });

export const filterAuthDisclosureIds = (disclosures: DisclosureType[]) =>
  (disclosures || []).map((disclosure) => {
    return disclosure.id;
  });

export const setEuTermsDeclined = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(EU_TERMS_DECLINED_KEY, 'true');
  } catch (error) {
    console.error('Error setting EU terms declined flag:', error);
  }
};

export const getEuTermsDeclined = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(EU_TERMS_DECLINED_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error getting EU terms declined flag:', error);
    return false;
  }
};

export const removeEuTermsDeclined = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(EU_TERMS_DECLINED_KEY);
  } catch (error) {
    console.error('Error removing EU terms declined flag:', error);
  }
};
