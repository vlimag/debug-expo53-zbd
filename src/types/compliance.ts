export type DisclosureType = {
  id: number;
  type_id: number;
  name: string;
  description: string;
  version: string;
  content_uri: string;
  due_date: string;
  createdAt: Date;
};

export type StatementType = {
  id: string;
  date: string;
  link: string;
};

export type ComplianceRootType = {
  disclosures: DisclosureType[] | [];
  disclosuresIsFetching: boolean;
  disclosuresFetchingError: boolean;
  disclosuresLastFetchTimestamp: number;
  statements: StatementType[] | [];
  statementsIsFetching: boolean;
  statementsFetchingError: boolean;
  statementsLastFetchTimestamp: number;
  hasDeclinedEuTerms: boolean;
  errorCode: string | undefined;
};

export enum SignUpDisclosureIds {
  TermsOfService = 2,
  PrivacyPolicy = 3,
}

export enum UserJurisdiction {
  EU = 2,
  PENDING_EU = 99,
}
