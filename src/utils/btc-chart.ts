import { ChartRanges } from '../types/btc-chart';
import { formatDateTimeFull, formatDateTimePartial } from './datetime';

export const getTextForRange = ({ range }: { range: ChartRanges }) => {
  switch (range) {
    case ChartRanges.OneDay:
      return 'today';
    case ChartRanges.OneWeek:
      return 'this week';
    case ChartRanges.OneMonth:
      return 'this month';
    case ChartRanges.OneYear:
      return 'this year';
    default:
      return 'all time';
  }
};

// we format the date differently depending on the selected range
export const getDateFormatter = ({ range }: { range: ChartRanges }) => {
  switch (range) {
    case ChartRanges.OneDay:
      return formatDateTimePartial;
    default:
      return formatDateTimeFull;
  }
};
