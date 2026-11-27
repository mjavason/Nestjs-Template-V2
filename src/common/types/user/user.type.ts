import { RoleDocumentType } from '@common/models/user/role.schema';

export type UserType = {
  firstName: string;
  lastName: string;
  authMethod: string;
  email: string;
  isEmailVerified: boolean;
  phoneNumber: string | null;
  isPhoneNumberVerified: boolean;
  password: string;
  userName: string;
  pictureUrl: string;

  roleId: string;
  role?: RoleDocumentType; //virtual
  permissions: string[];
  status: string;
  is2FAEnabled: boolean;
  hasActiveSubscription: boolean;
  isAutoSubscriptionEnabled: boolean;
  userType: string;
};

export enum UserStatusEnum {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum UserAuthMethodEnum {
  EMAIL = 'email',
  SOCIAL = 'social',
  PHONE = 'phone',
}

export enum UserKycStatusEnum {
  NULL = 'null',
  PENDING = 'pending',
  APPROVED = 'approved',
  DECLINED = 'declined',
}

export enum UserTypeEnum {
  USER = 'user',
  ADMIN = 'admin',
  SUPER = 'super',
  VENDOR = 'vendor',
}
