import type { ErrorType } from './error';

export type PeerPaymentRootType = {
  isFetching: boolean;
  pendingPayments: Array<Record<string, any>>;
  users: Array<Record<string, any>>;
  entityMap: Record<string, EntityType>;
  recentUsers: Array<Record<string, any>>;
  payments: Array<Record<string, any>>;
  error: ErrorType;
  searchUsers: Array<Record<string, any>>;
  searchString: string;
  description: string;
  title: string;
  selectedUsers: Record<string, any>;
};

export type UpdatePeerPaymentReqType = {
  peerPaymentId: string;
  userId: string;
  walletId: string;
  action: string;
};

export type CreatePeerPaymentPayloadType = {
  amount: string;
  senderId: string;
  senderWalletId: string;
  receiverId: string;
  receiverWalletId: string;
  type: string;
  comment?: string;
};

export type CreatePeerPaymentsType = {
  peerPayments: Array<CreatePeerPaymentPayloadType>;
};

export type EntityType = {
  id: string;
  name: string;
  image: string | null | undefined;
  website: string | null | undefined;
  company: string | null | undefined;
  storeUrl: string | null | undefined;
};

export type CommonCounterpartyType = {
  id: string | null | undefined;
  name: string;
  image: string;
  hideDomain?: boolean;
  localImage?: any;
};
