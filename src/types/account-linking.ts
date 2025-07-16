export type AccountLinkingRootType = {
  isTransfering: boolean;
  isFetchingPartners: boolean;
  supportedAccounts: any[];
  userLinkedAddresses: AccountLinkPartner[];
  isLinkingAccount: boolean;
  isFetchingLNAddresses: boolean;
  isUnlinkingAccount: boolean;
  suggestedPartnersTable: any[];
  lightningProvidersTable: any[];
};

type AccountLinkPartner = {
  lnAddress: string;
  type: string;
  domain: string;
};

export type AccountPartnersType = AccountLinkPartner[];

export type LinkUserAddrType = {
  lnAddress: string;
  lnAddressId?: string;
  operation?: string;
  type?: string;
  errorMessage?: string;
  pop2?: boolean;
};

export type LinkedGameProps = {
  entityName?: string;
  entityImage?: string;
  rewardsAppId?: string;
  id?: string;
  scope?: string;
};
