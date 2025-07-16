/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, Text, Alert } from 'react-native';
import { FlatList, TouchableOpacity } from 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useAppDispatch } from '../hooks/redux';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { TickCircle } from '../components/tick-circle';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { Button } from '../components/atoms/button';
import { Input } from '../components/atoms/input';
import { TopPadding } from '../components/atoms/top-padding';

// Utils
import {
  countriesWithSelectedTop,
  currenciesWithSelectedTop,
  currenciesWithSearch,
  countriesWithSearch,
} from '../utils/currencies';

// Constants
import { spacing, typo } from '../theme';
import { ICONS } from '../constants/icons';
import { CURRENCIES_SCREEN_WRAPPER_ID } from '../constants/tests';
import { selectSettings } from '../selectors/settings';

// Actions
import { updateCurrency } from '../actions/settings';
import { toastSuccess } from '../utils/toast';
import { goBack } from '../router/navigation-service';
import { usePreferences } from '../hooks/query/usePreferences';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const Wrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  flex: 1;
`;

const ItemWrapper = styled(TouchableOpacity)`
  flex-direction: row;
  align-items: center;
  margin-top: ${({ first }) => (!first ? spacing.base * 2 : 0)}px;
  padding: ${spacing.base}px ${spacing.base * 2}px;
`;

const InfoWrapper = styled(View)`
  flex: 1;
  flex-direction: column;
  justify-content: center;
  margin-left: ${spacing.regular}px;
`;

const CurrencyName = styled(Text)`
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
`;

const EmptyWrapper = styled(View)`
  padding: ${spacing.regular}px;
  display: flex;
  align-items: center;
`;

const EmptyLabel = styled(Text)`
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  text-align: left;
  opacity: 0.7;
`;

const ImageWrapper = styled.View`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 25px;
`;

const PromptWrapper = styled(View)`
  padding: 0 ${spacing.regular}px ${spacing.base}px;
`;

const Prompt = styled(Text)`
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  text-align: left;
`;

const SearchContainer = styled.View`
  padding-left: ${spacing.regular}px;
  padding-right: ${spacing.regular}px;
  padding-top: ${spacing.base}px;
`;

const ButtonWrapper = styled.View`
  padding: 30px;
  background-color: ${({ $theme }) => $theme.colors.background};
`;

const CurrencyImage = styled.Image`
  height: 32px;
  width: 32px;
`;

type Props = {
  navigation: Record<string, any>;
  route: Record<string, any>;
};

export const GeoListScreen = ({ navigation, route }: Props) => {
  const [displayCurrencies, setDisplayCurrencies] = useState(null);
  const [displayCountries, setDisplayCountries] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [currentSaved, setCurrentSaved] = useState(null);
  const { updateUserPreferences } = usePreferences();
  const theme = useTheme();
  const settings = useSelector(selectSettings);
  const dispatch = useAppDispatch();
  const { params } = route;

  useEffect(() => {
    if (settings.settings && settings.settings.length) {
      setCurrentSaved(settings.settings.find((item) => item.id === 1));
    }

    if (params?.myLocation) setCurrentSaved(params?.myLocation.iso_alpha_2_code);
  }, [settings.settings, params?.myLocation]);
  useAndroidBackButton();

  useEffect(() => {
    if (!currentSaved) return;

    if (search) {
      if (!params?.isCurrency && params?.countries) {
        const filteredCountries = countriesWithSearch(params.countries, search);
        const orderedCountries = countriesWithSelectedTop(filteredCountries, params?.myLocation);
        setDisplayCountries(orderedCountries);
        return;
      }

      const filteredCurrencies = currenciesWithSearch(settings.currencies, search);
      const orderedCurrencies = currenciesWithSelectedTop(filteredCurrencies, currentSaved);
      setDisplayCurrencies(orderedCurrencies);
      return;
    }

    if (!params?.isCurrency && params?.countries) {
      const orderedCountries = countriesWithSelectedTop(params?.countries, params?.myLocation);
      setDisplayCountries(orderedCountries);
      return;
    }

    const orderedCurrencies = currenciesWithSelectedTop(settings.currencies, currentSaved);
    setDisplayCurrencies(orderedCurrencies);
  }, [search, currentSaved]);

  useEffect(() => {
    if (!currentSaved) return;

    if (settings.currencies) {
      const orderedCurrencies = currenciesWithSelectedTop(settings.currencies, currentSaved);
      setDisplayCurrencies(orderedCurrencies);
    }
  }, [settings.currencies, currentSaved]);

  const handleGoBack = () => {
    // If user made no seletion - go back
    if (!selected) {
      navigation.goBack();
      return;
    }

    // If the user is in currency mode and selected their current setting - go back
    if (params?.isCurrency && selected === settings.settings[0].value) {
      navigation.goBack();
      return;
    }

    // If the user is in country mode and selected their current setting - go back
    if (!params?.isCurrency && selected === params?.myLocation?.iso_alpha_2_code) {
      navigation.goBack();
      return;
    }

    Alert.alert('Are you sure?', 'Your new selection will not be saved', [
      {
        text: 'Yes',
        onPress: () => navigation.goBack(),
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };

  const handleSave = () => {
    if (!params?.isCurrency && selected && selected !== params?.myLocation.iso_alpha_2_code) {
      updateUserPreferences({
        country: selected,
      });
      setSelected(null);
      toastSuccess('Successfully updated location');
      setTimeout(() => goBack(), 1000);
      return;
    }

    if (selected !== settings.settings[0].value) {
      dispatch(updateCurrency(selected));
      setSelected(null);
    }
  };

  const handleDisabled = () => {
    if (!selected) return true;
    if (params?.isCurrency && selected === settings.settings[0].value) return true;
    if (!params?.isCurrency && selected === params?.myLocation?.iso_alpha_2_code) return true;
    return false;
  };

  const renderItem = ({ item, index }) => {
    if (!item) return null;
    const geostringTitle = displayCountries ? item.zbd_country_name : `${item.name} (${item.code})`;
    return (
      <ItemWrapper first={index === 0} onPress={() => setSelected(displayCountries ? item.iso_alpha_2_code : item.id)}>
        <ImageWrapper>
          <CurrencyImage
            source={{
              uri: displayCountries ? item.flag_image.url : item.flagUrl,
            }}
            resizeMode="contain"
          />
        </ImageWrapper>
        <InfoWrapper>
          <CurrencyName $theme={theme}>{geostringTitle}</CurrencyName>
        </InfoWrapper>
        <TickCircle
          selected={selected === (item.iso_alpha_2_code || item.id)}
          saved={displayCountries ? currentSaved === item.iso_alpha_2_code : currentSaved.value === item.id}
        />
      </ItemWrapper>
    );
  };

  const renderEmptyList = () => (
    <EmptyWrapper>
      <EmptyLabel $theme={theme}>No Currencies</EmptyLabel>
    </EmptyWrapper>
  );

  return (
    <ScreenWrapperContainer testID={CURRENCIES_SCREEN_WRAPPER_ID} bgColor={theme.colors.background}>
      <NavBarContainer
        title={displayCountries ? 'Edit Location' : 'Currency Preferences'}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={handleGoBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Wrapper theme={theme}>
        <SearchContainer>
          <Input
            theme={theme}
            style={{
              color: theme.colors.textPrimary,
            }}
            iconLeft={ICONS.RMX_SEARCH}
            onChangeText={(t) => setSearch(t)}
            textContentType="emailAddress"
            keyboardType="email-address"
            autoCapitalize="none"
            value={search}
            placeholder={displayCountries ? 'Search locations' : 'Search currencies'}
            gutterBottom={25}
            placeholderTextColor={theme.colors.secondaryText}
          />
        </SearchContainer>
        <PromptWrapper>
          <Prompt $theme={theme}>{params?.isCurrency ? 'Select display currency' : 'Select country'}</Prompt>
        </PromptWrapper>
        <FlatList
          ListEmptyComponent={renderEmptyList}
          data={displayCountries ? displayCountries : displayCurrencies}
          renderItem={renderItem}
        />

        <ButtonWrapper $theme={theme}>
          <Button
            type={ButtonTypes.MAGIC_BLUE_BUTTON}
            isLoading={settings.settingsLoading}
            label="Save"
            isDisabled={handleDisabled()}
            onPress={handleSave}
          />
        </ButtonWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
