import type { ErrorType } from './error';

export type LightningAddressType = {
  domain: string;
  username: string;
  address: string;
  decodedMetadata: Record<string, any>;
  image: string | null | undefined;
};

export type LightningAddressRootType = {
  error: ErrorType | null | undefined;
  isFetching: boolean;
  searchResult: Record<string, any>;
  searchString: string;
  selectedAddresses: Array<Record<string, any>>;
};
