import queryString from 'query-string';
import { AppSortOptions, OffersOrderByEnum } from '../types/earn/zbd-offers';

export const mapSortToMagneto = ({ sort }: { sort: AppSortOptions }) => {
  switch (sort) {
    case AppSortOptions.HighestReward:
      return {
        'order-by': OffersOrderByEnum.Reward,
        'order-asc': false,
      };
    case AppSortOptions.LowestReward:
      return {
        'order-by': OffersOrderByEnum.Reward,
        'order-asc': true,
      };
    default:
      return null;
  }
};

export const buildQueryParamsForOffers = ({
  currentPage,
  totalPages,
  categoryName,
  sort,
}: {
  currentPage?: number;
  totalPages?: number | null;
  categoryName?: string | null;
  sort?: string | null;
}) => {
  const sortIsValid = Object.values(AppSortOptions).includes(sort as AppSortOptions);

  return queryString.stringify({
    'current-page': currentPage || 0,
    'total-pages': totalPages || 2,
    ...(categoryName && { 'category-name': categoryName }),
    ...(sortIsValid && mapSortToMagneto({ sort } as { sort: AppSortOptions })),
  });
};
