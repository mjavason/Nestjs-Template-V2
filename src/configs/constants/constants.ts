import { PaginationType } from '@common/types/responses/pagination.type';

export enum ConfigurationKey {
  PORT = 'PORT',
  APP_STAGE = 'APP_STAGE',
  SENTRY_DNS_URL = 'SENTRY_DNS_URL',
  DATABASE_URL = 'DATABASE_URL',
  BASE_URL = 'BASE_URL',
  JWT_EXPIRY = 'JWT_EXPIRY',
  JWT_SECRET = 'JWT_SECRET',

  MAIL_ADDRESS = 'MAIL_ADDRESS',
  MAIL_PASSWORD = 'MAIL_PASSWORD',
  MAIL_HOST = 'MAIL_HOST',
  MAIL_PORT = 'MAIL_PORT',
  MAIL_SENDER_FROM = 'MAIL_SENDER_FROM',

  S3_ROOT_USER = 'S3_ROOT_USER',
  S3_ROOT_PASSWORD = 'S3_ROOT_PASSWORD',
  S3_ENDPOINT = 'S3_ENDPOINT',
  S3_BUCKET = 'S3_BUCKET',
  S3_REGION = 'S3_REGION',

  APP_NAME = 'APP_NAME',
  CLOUDINARY_API_NAME = 'CLOUDINARY_API_NAME',
  CLOUDINARY_API_KEY = 'CLOUDINARY_API_KEY',
  CLOUDINARY_API_SECRET = 'CLOUDINARY_API_SECRET',

  FIREBASE_CLIENT_EMAIL = 'FIREBASE_CLIENT_EMAIL',
  FIREBASE_PRIVATE_KEY = 'FIREBASE_PRIVATE_KEY',
  FIREBASE_PROJECT_ID = 'FIREBASE_PROJECT_ID',

  NODE_ENV = 'NODE_ENV',

  REDIS_HOST = 'REDIS_HOST',
  REDIS_PORT = 'REDIS_PORT',
  REDIS_PASSWORD = 'REDIS_PASSWORD',

  LOKI_HOST = 'LOKI_HOST',
  LOKI_USERNAME = 'LOKI_USERNAME',
  LOKI_BASIC_AUTH = 'LOKI_BASIC_AUTH',

  SMTP_BRIDGE_PASSWORD = 'SMTP_BRIDGE_PASSWORD',
}

export enum AppStageEnum {
  LOCAL = 'local',
  STAGING = 'staging',
  PRODUCTION = 'prod',
}

export enum APP_MODULES {
  GLOBAL = 'app',
  AUTH = 'auth',
  MAIL = 'mail',
  ROLE = 'role',
  USER = 'user',
}

export const SCHEMA_KEYS = {
  FILE: 'File',
  ROLE: 'Role',
  TOKEN: 'Token',
  USER: 'User',
  SYSTEM_SETTINGS: 'SystemSettings',
};

export enum TimeDurationInSeconds {
  OneMonth = 30 * 24 * 60 * 60,
  OneWeek = 7 * 24 * 60 * 60,
  OneDay = 24 * 60 * 60,
  TwelveHours = 12 * 60 * 60,
  OneHour = 60 * 60,
  ThirtyMinutes = 30 * 60,
  FifteenMinutes = 15 * 60,
  FiveMinutes = 5 * 60,
  OneMinute = 60,
  ThirtySeconds = 30,
  TenSeconds = 10,
  OneSecond = 1,
}

export const APP_NAME = 'Startup';

export const EmptyPaginationResponse: {
  data: { items: []; pagination: PaginationType };
} = {
  data: {
    items: [],
    pagination: {
      currentPage: 1,
      currentLimit: 10,
      totalPages: 1,
      totalCount: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      nextPage: null,
      previousPage: null,
    },
  },
};
