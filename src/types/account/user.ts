export type LoginUserParamsType = {
  email: string;
  password: string;
  uniqueDeviceId?: string;
};

export type SignUpUserParamsType = {
  email: string;
  password: string;
  code?: string;
};

export type SignUpUserPayloadType = {
  email: string;
  password: string;
  username?: string;
  name: string;
  inviteCode: string;
  uniqueDeviceId?: string;
  disclosureIds: Array<number>;
  code?: string;
};

export type UserTypeEnum = 'normal' | 'developer' | 'admin';

export type UserType = {
  consumerId: string | null | undefined;
  createdAt: string;
  email: string;
  entities: Array<Record<string, any>>;
  // entities are not used in mobile wallet
  entityWalletId: string | null | undefined;
  hasFinishedTutorialDashboard: boolean;
  hasFinishedTutorialMobile: boolean;
  id: string;
  image: string | null | undefined;
  is2faEnabled: boolean;
  isEmailVerified: boolean;
  isIdVerified: boolean;
  name: string;
  pin: string | null | undefined;
  shouldReceiveEmail: boolean;
  shouldReceiveNotifications: boolean;
  oauthId: string | null | undefined;
  oauthType: string | null | undefined;
  uniqueDeviceId: string | null | undefined;
  updatedAt: string;
  usedInvitationCode: string;
  userType: UserTypeEnum;
  userWalletId: string;
  username: string;
  social: SocialURLsType;
  sessionId?: string;
};

export type PatchUserPayloadType = {
  hasFinishedTutorialMobile?: boolean;
  isPublicPayPageEnabled?: boolean;
  image?: string | null | undefined;
  name?: string;
  publicBio?: string;
  shouldReceiveNotifications?: boolean;
  userId?: string;
  social?: SocialURLsType;
  username?: string;
};

export type SocialURLsType = {
  twitter?: string;
  twitch?: string;
  youtube?: string;
  discord?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
};
