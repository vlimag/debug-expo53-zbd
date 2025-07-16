import moment, { MomentInput } from 'moment-timezone';

// Utils
import { addPlural } from './string';

// Constants
import { TIMER_LESS_THAN_A_MINUTE, TIME_ENDED_MESSAGE } from '../constants/messages';

moment.updateLocale('en', {
  relativeTime: {
    future: 'in %s',
    past: '%s ago',
    s: '1s',
    ss: '%s s',
    m: '1m',
    mm: '%dm',
    h: '1h',
    hh: '%dh',
    d: '1d',
    dd: '%dd',
    M: '1M',
    MM: '%dM',
    y: '1Y',
    yy: '%dY',
  },
});

export const formatFromNow = (date: moment.MomentInput) => {
  return moment(date).fromNow();
};

export const formatFromNowNotifications = (date: moment.MomentInput) => {
  const now = moment();
  const targetDate = moment(date);
  const yesterday = moment().subtract(1, 'days');
  const aWeekAgo = moment().subtract(7, 'days');
  if (targetDate.isSame(now, 'day')) return 'Today';
  if (targetDate.isSame(yesterday, 'day')) return 'Yesterday';
  if (targetDate.isAfter(aWeekAgo)) return 'This week';
  if (targetDate.isAfter(now.subtract(1, 'year'))) return targetDate.format('MMMM');
  return targetDate.format('MMMM - YYYY');
};

export const formatFromNowChat = (date: moment.MomentInput) => {
  let str = formatFromNow(date);
  str = str.replace(' ago', '');
  if (str.includes('s')) return '1m';
  if (str.includes('m') || str.includes('h')) return str;
  // for times greater than 24 h, returns whole date format, eg: April 4, 2027
  return moment(date).format('MMM D, YYYY');
};

export const formatFromNowMsg = (date: moment.MomentInput) => {
  const str = formatFromNow(date);
  if (str.includes('s')) return '1m ago';
  if (str.includes('m') || str.includes('h')) return str;
  // for times greater than 24 h, returns whole date format, eg: April 4, 2027
  return moment(date).format('MMM D, YYYY');
};

export const formatFromNowWithoutSuffix = (date: moment.MomentInput) => {
  return moment(date).fromNow(true);
};

export const formatDateTimeFull = (date: moment.MomentInput) => {
  return moment(date).format('h:mm A MM/DD/YYYY');
};

export const formatDateTimePartial = (date: moment.MomentInput) => {
  return moment(date).format('h:mm A MM/DD');
};

export const formatDateTimeUserFriendly = (date: MomentInput) => {
  return moment(date).format('MMM D, YYYY h:mm A');
};

export const formatDateUserFriendly = (date: moment.MomentInput) => {
  return moment(date).format('MMM D, YYYY');
};

export const formatDateUserFriendlyV2 = (date: moment.MomentInput) => {
  return moment(date).format('MMM Do');
};

export const formatUnixDateTimeFull = (date: number) => {
  return moment.unix(date).format('h:mm A MM/DD/YYYY');
};

export const formatUnixDate = (date: number) => {
  return moment.unix(date).format('MM/DD/YYYY');
};

export const formatDate = (date: moment.MomentInput) => {
  return moment(date).format('MM/DD/YYYY');
};

export const formatAdjoeBday = (date: moment.MomentInput) => {
  return moment(date).format('YYYY-MM-DD');
};

export const formatUnixTime = (date: number) => {
  return moment.unix(date).format('h:mm A');
};

export const isAfterToday = (date: moment.MomentInput) => {
  return moment().isAfter(date);
};

export const getMinute = (date: moment.MomentInput) => {
  return moment(date).format('mm');
};

export const shouldNotGroupMsg = (
  currentMessage: string | number,
  diffMessage: string | number | undefined
): boolean => {
  const time1 = formatUnixDate(currentMessage as number);
  const time2 = formatUnixDate(diffMessage as number);
  const time1min = getMinute(currentMessage);
  const time2min = getMinute(diffMessage);
  return time1min !== time2min && time1 !== time2;
};

export const formatTomorrow = (minified?: boolean) => {
  const now = moment.utc();
  const midnight = moment.utc().endOf('day');
  const hours = midnight.diff(now, 'hours');
  const minutes = midnight.diff(now, 'minutes') % 60;
  return minified ? `${hours}h ${minutes} min` : `${hours} hours, ${minutes} min`;
};

export const todayIsBefore = (date?: Date) => {
  const now = moment.utc();
  return moment.utc(date).isBefore(now);
};

export const todayIsAfter = (date?: Date) => {
  const now = moment.utc();
  return moment.utc(now).isAfter(date);
};

export const dateIsOlderThanNHours = (date, hours) => {
  if (!date || !hours) return false;
  const nHoursAgo = moment().subtract(hours, 'hours');
  return moment(date).isBefore(nHoursAgo);
};

// eg: 2021-02-10T00:00:00.000Z becomes 10 Feb 2021
export const formatDateToString = (date: string) => moment(date).format('D MMM YYYY');

// Check if it's Valentines
export const isValentines = () => {
  const now = moment().tz('America/New_York');
  const startValentines = moment().tz('America/New_York').year(now.year()).month('February').date(10).startOf('day');
  const endValentines = moment().tz('America/New_York').year(now.year()).month('February').date(15).endOf('day');
  return now.isBetween(startValentines, endValentines, null, '[]');
};

// Get the remaining days of Valentines special
export const daysLeftOfValentines = () => {
  const now = moment().tz('America/New_York');
  const endValentines = moment().tz('America/New_York').year(now.year()).month('February').date(15).endOf('day');
  if (now.isAfter(endValentines)) {
    return 0;
  }

  const end = endValentines.diff(now, 'days');
  return `${end + 1} day${end !== 0 ? 's' : ''} left`; // Add 1 to include the end date as a full day
};

//  Get the remaining days of Christmas
export const daysLeftOfChristmas = () => {
  const now = moment();
  const endChristmas = moment().year(now.year()).month('December').date(31).endOf('day');
  if (now.isAfter(endChristmas)) {
    return 0;
  }

  const end = endChristmas.diff(now, 'days');
  return `${end + 1} day${end !== 0 ? 's' : ''} left`; // Add 1 to include the end date as a full day
};

export const daysUntil = (targetDate) => {
  // Use moment.utc() for both current and target dates to ensure UTC is used
  const currentDate = moment.utc();
  const endDate = moment.utc(targetDate);

  // Calculate the difference in days
  const differenceInDays = endDate.diff(currentDate, 'days');
  return differenceInDays;
};

export const getYearsFromBirthday = ({ birthday }: { birthday?: string }) => {
  if (!birthday) return null;
  const birthdayDate = moment(birthday);
  const now = moment();
  const years = now.diff(birthdayDate, 'years');
  return years;
};

export const formatRemainingTime = ({
  targetDate,
  suffix = '',
  prefix = '',
  returnTimeOnly = false,
  timeEndedMessage = TIME_ENDED_MESSAGE,
}: {
  targetDate: string | Date;
  suffix?: string;
  prefix?: string;
  returnTimeOnly?: boolean;
  timeEndedMessage?: string;
}) => {
  // Parse the target date and the current date as UTC
  const endDate = moment.utc(targetDate);
  const currentDate = moment.utc();

  // Calculate the difference in milliseconds
  const differenceInTime = endDate.diff(currentDate);

  // Convert this to appropriate units
  const differenceInSeconds = Math.floor(differenceInTime / 1000);
  const differenceInMinutes = Math.floor(differenceInSeconds / 60);
  const differenceInHours = Math.floor(differenceInMinutes / 60);
  const differenceInDays = Math.floor(differenceInHours / 24);

  let formattedString = '';

  if (differenceInDays >= 1) {
    formattedString = `${differenceInDays} ${addPlural('day', differenceInDays)}`;
  } else if (differenceInHours >= 1) {
    formattedString = `${differenceInHours} ${addPlural('hour', differenceInHours)}`;
  } else if (differenceInMinutes >= 1) {
    formattedString = `${Math.floor(differenceInMinutes)} ${addPlural('min', differenceInMinutes)}`;
  } else if (differenceInSeconds > 0) {
    formattedString = TIMER_LESS_THAN_A_MINUTE;
  } else {
    formattedString = timeEndedMessage;
  }

  return returnTimeOnly
    ? formattedString
    : `${prefix}${prefix ? formattedString.toLowerCase() : formattedString}${suffix}`;
};

// Get remaining days or hours while hours passed
export const daysLeft = (hours) => {
  const now = moment();
  const nHoursAhead = moment().add(hours, 'hours');
  if (now.isAfter(nHoursAhead)) {
    return 0;
  }

  const end = nHoursAhead.diff(now, 'days');
  if (end > 0) {
    return `${end} ${addPlural('day', end)} left`;
  }
  const endHours = nHoursAhead.diff(now, 'hours');
  return `${endHours} ${addPlural('hour', endHours)} left`;
};

// Get remaining days and hours while hours passed
export const timeLeft = (hours) => {
  const now = moment();
  const nHoursAhead = moment().add(hours, 'hours');
  if (now.isAfter(nHoursAhead)) return 0;
  let result = '';
  const left = moment.duration(moment(nHoursAhead).diff(now));
  const monthsRemain = left.months();
  if (monthsRemain > 0) result += `${monthsRemain}mo`;
  const daysRemain = left.days();
  if (daysRemain > 0) result += ` ${daysRemain}d`;
  const hoursRemain = left.hours();
  if (hoursRemain > 0) result += ` ${hoursRemain}h`;
  const minutesRemain = left.minutes();
  if (minutesRemain > 0) result += ` ${minutesRemain}m`;
  return result;
};

export const isOlderThanDays = (date: string, days: number) => {
  const recordedDate = new Date(date);
  const differenceInDays = (Date.now() - recordedDate.getTime()) / (1000 * 60 * 60 * 24);
  return differenceInDays > days;
};

export const isOlderThanPointInTime = ({ date, pointInTime }: { date: string; pointInTime: string }) => {
  const givenDate = new Date(date);
  const targetDate = new Date(pointInTime);
  return givenDate < targetDate;
};

export const isOlderThanMinutes = (date: string, minutes: number) => {
  if (!date || !minutes) return true;
  const recordedDate = new Date(date);
  const differenceInMinutes = (Date.now() - recordedDate.getTime()) / (1000 * 60);
  return differenceInMinutes > minutes;
};

export const isDateBetween = (startDate: moment.MomentInput, endDate: moment.MomentInput) => {
  return moment().isBefore(endDate) && moment().isAfter(startDate);
};

export const formatDateToFullMonthYear = ({ date, format = 'YYYY-MM' }: { date: string; format?: string }) =>
  moment(date, format).format('MMMM YYYY');
