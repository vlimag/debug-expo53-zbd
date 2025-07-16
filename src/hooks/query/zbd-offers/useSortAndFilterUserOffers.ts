import { AppUserOfferType, UserOffersCategoriesEnum, UserOffersSortEnum } from '../../../types/earn/zbd-offers';

const getUserOffersFilteredAndSorted = ({
  verifiedCategory,
  verifiedSort,
  userOffers,
}: {
  verifiedCategory: string;
  verifiedSort: string;
  userOffers: AppUserOfferType[];
}) => {
  if (verifiedCategory === '' && verifiedSort === '') return userOffers;
  let offers = userOffers;
  if (verifiedCategory !== '')
    offers = offers.filter((item) => {
      switch (verifiedCategory) {
        case UserOffersCategoriesEnum.All:
          return true;
        case UserOffersCategoriesEnum.Completed:
          return !item.events.length || item.events.every((event) => event.isUserCompleted);
        case UserOffersCategoriesEnum.InProgress:
          return item.events.some((event) => !event.isUserCompleted);
        default:
          return true;
      }
    });
  if (verifiedSort !== '') {
    offers = [...offers].sort((a, b) => {
      switch (verifiedSort) {
        case UserOffersSortEnum.HighestReward:
          return b.reward - a.reward;
        case UserOffersSortEnum.LowestReward:
          return a.reward - b.reward;
        case UserOffersSortEnum.Newest:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case UserOffersSortEnum.Oldest:
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        default:
          return -1;
      }
    });
  }
  return offers;
};

export const useSortAndFilterUserOffers = ({
  searchParams,
  categories,
  sortOptions,
  userOffers,
}: {
  searchParams?: {
    userOfferCategory: string | null;
    userOfferSort: string | null;
  };
  categories: Array<string>;
  sortOptions: Array<string>;
  userOffers: Array<AppUserOfferType>;
}) => {
  const category = searchParams?.userOfferCategory;
  const verifiedCategory = category && categories?.includes(category) ? category : '';

  const sort = searchParams?.userOfferSort;
  const verifiedSort = sort && sortOptions?.includes(sort) ? sort : '';

  const userOffersFilteredAndSorted = getUserOffersFilteredAndSorted({
    verifiedCategory,
    verifiedSort,
    userOffers,
  });

  return { verifiedCategory, verifiedSort, userOffersFilteredAndSorted };
};
