import { WALLET_STATE_CONFIG_OPTIONS, RESTRICTED_FEATURES } from '../../constants/compliance';
import { CashoutType } from '../../constants/cash-out';

type ComplianceConfigValue = boolean | string | CashoutType | WALLET_STATE_CONFIG_OPTIONS.KYC;

export type ComplianceConfigType = {
  readonly [K in keyof typeof RESTRICTED_FEATURES]: ComplianceConfigValue;
};
