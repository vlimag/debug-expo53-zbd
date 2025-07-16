// TODO: try to use the defined reducer state
import { AppSettingRootType } from './app/app-setting';
import { EventsRootType } from './events';
import { GamesRootType } from './games';
import { NetworManagerRootType } from './network-manager';
import { TimeLeftCardManagerType } from './time-left-card-manager';

export type RootState = {
  games: GamesRootType;
  gifs: Record<string, any>;
  fiat: Record<string, any>;
  zbdgg: Record<string, any>;
  theme: Record<string, any>;
  polls: Record<string, any>;
  wallet: Record<string, any>;
  invoice: Record<string, any>;
  account: Record<string, any>;
  voucher: Record<string, any>;
  settings: Record<string, any>;
  keyboard: Record<string, any>;
  bitstamp: Record<string, any>;
  applovin: Record<string, any>;
  appSetting: AppSettingRootType;
  compliance: Record<string, any>;
  peerPayment: Record<string, any>;
  deeplinking: Record<string, any>;
  connectedApps: Record<string, any>;
  linkedAccounts: Record<string, any>;
  idVerification: Record<string, any>;
  inAppBottomSheet: Record<string, any>;
  lightningAddress: Record<string, any>;
  systemNotifications: Record<string, any>;
  timeLeftCardManager: TimeLeftCardManagerType;
  networkManager: NetworManagerRootType;
  events: EventsRootType;
};

export type Action = {
  type: string;
  payload?: any;
  meta?: Record<string, any>;
};

export type PromiseAction = Promise<Action>;

export type GetState = () => Record<string, any>;

export type ThunkAction = (dispatch: Dispatch, getState: GetState) => any;

export type Dispatch = (action: Action | PromiseAction | ThunkAction | Array<Action>) => any;
