export const countriesWithSelectedTop = (countries, myLocation) => {
  const countriesWithoutCurrent = countries.filter(
    (country) => country.iso_alpha_2_code !== myLocation.iso_alpha_2_code
  );
  return [myLocation, ...countriesWithoutCurrent];
};

export const currenciesWithSelectedTop = (currencies, selected) => {
  if (!currencies?.length) return [];
  const currentCurrency = currencies.filter?.((currency) => currency.id === selected.value) || [];
  const currenciesWithoutCurrent = currencies.filter?.((currency) => currency.id !== selected.value) || [];
  return [...currentCurrency, ...currenciesWithoutCurrent];
};

export const countriesWithSearch = (countries, searchTerm) => {
  if (!countries) return [];
  const searchResults = countries.filter((country) =>
    country.zbd_country_name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return searchResults;
};

export const currenciesWithSearch = (currencies, searchTerm) => {
  if (!currencies) return [];
  const searchResults = currencies.filter((currency) => currency.name.toLowerCase().includes(searchTerm.toLowerCase()));
  return searchResults;
};
