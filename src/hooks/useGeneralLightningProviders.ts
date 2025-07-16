import { useMemo } from 'react';
import { useSelector } from 'react-redux';

// Selectors
import { selectLinkedAccounts } from '../selectors/linked-accounts';

// Constants
import { HUBDB_PROVIDER_DOMAIN } from '../constants/cash-out';

export const useGeneralLightningProviders = () => {
  const linkedAccounts = useSelector(selectLinkedAccounts);

  const generalLightningProviders = () => {
    const knownProvidersDomain = linkedAccounts.lightningProvidersTable.map(
      (lnProvider) => lnProvider.values[HUBDB_PROVIDER_DOMAIN].split('@')?.[1]
    );
    return linkedAccounts.userLinkedAddresses.map((linked) => {
      const linkedDomain = linked.lnAddress.split('@')?.[1];
      return {
        ...linked,
        isKnownProvider: true,
        isCustom: !knownProvidersDomain.includes(linkedDomain),
        ...(linkedAccounts.lightningProvidersTable.find(
          (provider) => provider.values[HUBDB_PROVIDER_DOMAIN].split('@')?.[1] === linkedDomain
        ) || {}),
      };
    });
  };

  const providers = useMemo(() => generalLightningProviders(), [linkedAccounts]);
  return providers;
};
