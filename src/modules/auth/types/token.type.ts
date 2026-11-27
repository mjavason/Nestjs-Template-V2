export type TokenType = {
  userId: string;
  type: string;
  token: string;
  expiresAt: number;
  createdAt?: Date;
  metaData: Record<string, any>;
};

export enum TokenExpiryEnum {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

export enum TokenTypeEnum {
  PASSWORD_RESET = 'password_reset',
  EMAIL_CONFIRM = 'email_confirm',
  PHONE_CONFIRM = 'phone_confirm',
  REFRESH_TOKEN = 'refresh_token',
  TWO_FACTOR = 'two_factor',
  LIVE_LOCATION_SHARE = 'live_location_share',
  RIDE_SHARE = 'ride_share',
}
