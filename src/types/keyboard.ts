export type KeyboardReducerRootType = {
  kind: string;
  payload: any;
  amount: string;
  unit: 'SATS' | '$ USD';
  isFormSubmitted: boolean;
  label: string;
};
