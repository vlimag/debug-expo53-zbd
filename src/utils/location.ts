/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { GEO_LOCATION, GEO_LOCATION_HUBDB } from '../constants/geo';
import { US_CODE } from '../constants/location';

// Services
import { getHubDBTable, updateUserPreferences } from '../services/api';

// Utils
import { safeJsonParse } from './string';

export const getGeolocation: (...args: Array<any>) => any = async () => {
  const locationCode = await AsyncStorage.getItem(GEO_LOCATION);
  return locationCode;
};

export const setGeolocation = async (location: string) => {
  location && (await AsyncStorage.setItem(GEO_LOCATION, location));
};

export const fetchLocations = async () => {
  const allCountries = await getHubDBTable(GEO_LOCATION_HUBDB);
  if (!allCountries.data?.data?.length) return [];
  return allCountries.data?.data;
};

export const getCountryIp = async () => {
  const cacheKey = 'countryCodeCache';
  const storedData = await AsyncStorage.getItem(cacheKey);

  if (storedData) {
    const { countryCode, expiry } = safeJsonParse(storedData);
    if (new Date() < new Date(expiry)) return countryCode;
  }

  try {
    const response = await axios.get('https://ipapi.co/json/');
    if (response?.data?.country_code) {
      // Setting expiration date to 1 day from now
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 1);
      await AsyncStorage.setItem(
        cacheKey,
        JSON.stringify({
          countryCode: response.data.country_code,
          expiry: expiry.toISOString(),
        })
      );
      return response.data.country_code;
    }
  } catch (err) {
    console.log('Failed to get location', err);
    return 'US';
  }
};

export const storeLocation = async () => {
  try {
    const response = await getCountryIp();

    if (response?.data?.country_code) {
      await updateUserPreferences({
        country: response?.data?.country_code,
      });
    }
  } catch (err) {
    console.log('Failed to get location');
  }
};

export const getLocationData = async (preferrredCountry: string): Promise<any> => {
  const allCountriesRes = await getHubDBTable(GEO_LOCATION_HUBDB);
  const allCountries = allCountriesRes?.data?.data ?? [];
  if (!allCountries) return;
  let location = preferrredCountry;
  if (!location) location = US_CODE;
  const locationData = allCountries.find((item) => item.iso_alpha_2_code === location);
  return locationData;
};
