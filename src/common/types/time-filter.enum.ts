export enum TimeFilterEnum {
  TODAY = 'today', // just today
  WEEK = 'week', // last 7 days including today
  MONTH = 'month', // last 30 days including today
  YEAR = 'year', // last 12 months including this month
  FIVE_YEARS = 'five_years', // last 5 years including this year
  CUSTOM = 'custom', // custom date range - in days
}
