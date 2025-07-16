export type LinkedBankAccountType = {
  description: string;
  id: string;
  mask: string;
  subtype: string;
  type: string;
};

export type LinkedInstituionType = {
  name: string;
  id: string;
  accounts: LinkedBankAccountType[];
};

export type LinkedBankType = {
  accessTokenId: string;
  vendorId: number;
  institution: LinkedInstituionType;
};
