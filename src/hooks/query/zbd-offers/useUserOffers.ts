import { useInfiniteQuery } from 'react-query';
import { useRef } from 'react';

// Components
import { sortOptions } from '../../../screens/ad-tech/zbd-offers/user-offers';

// Utils
import { zebe } from '../../../utils/zebe';
import { toastError } from '../../../utils/toast';

// Constants
import { GET_USER_OFFERS } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

// Services
import { getZbdOffersUserOffers } from '../../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Hooks
import { useSortAndFilterUserOffers } from './useSortAndFilterUserOffers';

// Types
import { UserOffersCategoriesEnum, UserOffersSortEnum, AppUserOfferType } from '../../../types/earn/zbd-offers';

/**
 * Dynamically derive categories based on the fetched offers.
 * Example logic: check each offer's "events" to see if it's completed or in progress.
 * Adjust as needed to reflect your real data structure.
 */
const getCategoriesDynamically = ({ allItems }: { allItems: AppUserOfferType[] }): UserOffersCategoriesEnum[] => {
  const hasCompleted = allItems.some((offer) => offer.isUserCompleted);
  const hasInProgress = allItems.some((offer) => !offer.isUserCompleted);

  const categories = [UserOffersCategoriesEnum.All];

  if (hasInProgress) {
    categories.push(UserOffersCategoriesEnum.InProgress);
  }

  if (hasCompleted) {
    categories.push(UserOffersCategoriesEnum.Completed);
  }

  return categories;
};

export const useUserOffers = ({
  searchParams,
}: {
  searchParams: {
    userOfferCategory?: UserOffersCategoriesEnum | null;
    userOfferSort?: UserOffersSortEnum | null;
  };
}) => {
  const { userOfferCategory, userOfferSort } = searchParams;
  const totalPagesRef = useRef<number | null>(null);

  async function fetchUserOffers({
    pageParam = 0,
    category,
    sort,
  }: {
    pageParam?: number;
    category?: UserOffersCategoriesEnum | null;
    sort?: UserOffersSortEnum | null;
  }) {
    const [error, result] = await zebe(
      getZbdOffersUserOffers({
        currentPage: pageParam,
        categoryName: category,
        totalPages: totalPagesRef.current ?? undefined,
        sort,
      })
    );

    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching User Offers',
        eventName: 'app_user_offers_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'getUserOffers',
      });
      toastError('Failed to fetch user offers!');
      throw error;
    }

    return result;
  }

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, error } = useInfiniteQuery({
    queryKey: [GET_USER_OFFERS, userOfferCategory, userOfferSort],
    queryFn: async ({ pageParam }) =>
      fetchUserOffers({
        pageParam,
        category: userOfferCategory,
        sort: userOfferSort,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage?.data?.data || { currentPage: 0, totalPages: 0 };
      totalPagesRef.current = totalPages;
      const nextPage = currentPage + 1;
      return nextPage >= totalPages ? undefined : nextPage;
    },
    keepPreviousData: false,
  });

  // Flatten all pages for infinite scroll
  const allOffers = data?.pages?.flatMap((page) => page?.data?.data?.items ?? []) || [];

  const userOffersCategories = getCategoriesDynamically({ allItems: allOffers });

  const { userOffersFilteredAndSorted: finalOffers } = useSortAndFilterUserOffers({
    searchParams: {
      userOfferCategory,
      userOfferSort,
    },
    categories: userOffersCategories,
    userOffers: allOffers,
    sortOptions,
  });

  const userOffersTotal = finalOffers.length;

  return {
    userOffersFilteredAndSorted: finalOffers,
    userOffersCategories,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoadingUserOffers: isLoading,
    userOffersTotal,
    error,
  };
};
