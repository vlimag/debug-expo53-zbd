/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';

// Constants
import { colors, typo } from '../theme';
import { GEOLIST_ROUTE } from '../constants/routes';
import { GEO_LOCATION_HUBDB } from '../constants/geo';
import { US_CODE } from '../constants/location';
import { RESIZE_CONTAIN } from '../constants/image';
import { LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID } from '../constants/tests';

// Utils & Services
import { getHubDBTable } from '../services/api';
import { navigate } from '../router/navigation-service';
import { usePreferences } from '../hooks/query/usePreferences';
import { getCountryIp } from '../utils/location';

const Wrapper = styled.View`
  background-color: ${({ theme, $disableTheme }) => ($disableTheme ? colors.lightGray7 : theme.colors.background5)};
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
`;

const ImageWrapper = styled.View`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 25px;
`;

const CurrencyImage = styled.Image`
  height: 32px;
  width: 32px;
`;

const Country = styled.View`
  margin-left: 10px;
  padding: 3px 15px;
  background-color: ${({ theme, $disableTheme }) =>
    $disableTheme ? colors.offWhite2 : theme.colors.settingsBackground};
  border-radius: 10px;
`;

const CountryText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme, $disableTheme }) => ($disableTheme ? colors.black : theme.colors.walletHeaderText)};
`;

const Location = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
`;

const LocationText = styled.Text`
  color: ${({ theme, $disableTheme }) => ($disableTheme ? colors.black : theme.colors.textPrimary)};
  margin: 10px 0px;
`;

const EditLocationText = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme, $disableTheme }) => ($disableTheme ? colors.black : theme.colors.textPrimary)};
  margin-top: 10px;
`;

type Props = {
  disableTheme?: boolean;
  useCurrentLocation?: boolean;
};

export const LocationBox = ({ useCurrentLocation, disableTheme = false }: Props) => {
  const [myLocation, setMyLocation] = useState(null);
  const [allCountries, setAllCountries] = useState<any[]>();
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const { preferences } = usePreferences();
  const getLocations = useCallback(async () => {
    try {
      setIsFetchingLocation(true);
      const allCountries = await getHubDBTable(GEO_LOCATION_HUBDB);
      setAllCountries(allCountries?.data?.data ?? []);
      await getMyLocation();
      setIsFetchingLocation(false);
    } catch (err) {
      setIsFetchingLocation(false);
    }
  }, []);
  const getMyLocation = useCallback(async () => {
    let location = preferences?.country;

    if (!preferences?.country && useCurrentLocation) {
      const res = await getCountryIp();
      location = res || US_CODE;
    }
    if (!location) location = US_CODE;
    const locationData = allCountries && allCountries?.find((item) => item.iso_alpha_2_code === location);
    locationData && setMyLocation(locationData);
  }, [preferences?.country, allCountries]);

  useEffect(() => {
    if (!allCountries) getLocations();
  }, []);

  useEffect(() => {
    if (allCountries) getMyLocation();
  }, [allCountries, preferences?.country]);

  if (!myLocation)
    return (
      <ActivityIndicator
        style={{
          margin: 20,
        }}
        testID={LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID}
      />
    );
  return (
    <Wrapper $disableTheme={disableTheme}>
      {isFetchingLocation && <ActivityIndicator />}
      <Location>
        <ImageWrapper>
          <CurrencyImage
            source={{
              uri: myLocation.flag_image.url,
            }}
            resizeMode={RESIZE_CONTAIN}
          />
        </ImageWrapper>
        <Country $disableTheme={disableTheme}>
          <CountryText $disableTheme={disableTheme}>{myLocation.zbd_country_name}</CountryText>
        </Country>
      </Location>
      <LocationText $disableTheme={disableTheme}>
        Editing your location will impact location dependent features such as deposit, withdraw, and available games.
      </LocationText>
      <TouchableOpacity
        onPress={() =>
          navigate(GEOLIST_ROUTE, {
            countries: allCountries,
            myLocation,
          })
        }
      >
        <EditLocationText $disableTheme={disableTheme}>Edit your Location &#x2192;</EditLocationText>
      </TouchableOpacity>
    </Wrapper>
  );
};
