import { useRef } from 'react';
import { useInfiniteQuery } from 'react-query';

// Hooks
import { useOffersCategories } from './useOffersCategories';

// Services
import { getZbdOffers } from '../../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Utils
import { zebe } from '../../../utils/zebe';

// Constants
import { GET_OFFERS } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

// Types
import { AppSortOptions } from '../../../types/earn/zbd-offers';

export const useOffers = ({
  searchParams,
}: {
  searchParams?: {
    category?: string | null;
    sort?: AppSortOptions | null;
  };
}) => {
  const sortOptions = [AppSortOptions.HighestReward, AppSortOptions.LowestReward];

  const totalPagesRef = useRef<number | null>(null);
  const { offersCategories, isLoadingCategories } = useOffersCategories();

  const fetchOffers = async ({ pageParam = 0 }: { pageParam?: number }) => {
    const [error, result] = await zebe(
      getZbdOffers({
        currentPage: pageParam,
        totalPages: totalPagesRef.current ?? undefined,
        categoryName: searchParams?.category,
        sort: searchParams?.sort,
      })
    );
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching general offers',
        eventName: 'app_general_offers_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchOffers',
      });
      throw error;
    }
    return result;
  };

  const {
    data: offersData,
    isLoading: offersIsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [GET_OFFERS, searchParams?.category, searchParams?.sort],
    queryFn: async ({ pageParam }) => fetchOffers({ pageParam }),

    getNextPageParam: (lastPage) => {
      const { currentPage = 0, totalPages = 0 } = lastPage?.data?.data || {};
      totalPagesRef.current = totalPages;
      const nextPage = currentPage + 1;
      return nextPage >= totalPages ? undefined : nextPage;
    },

    keepPreviousData: false,
    refetchOnMount: false,
  });

  const allOffersWithSession =
    offersData?.pages?.flatMap((page) => {
      const sessionId = page?.data?.data?.sessionId;
      const offers = page?.data?.data?.offers ?? [];
      return offers.map((offer: any) => ({
        ...offer,
        sessionId,
      }));
    }) ?? [];

  return {
    offersCategories,
    isFetchingNextPage,
    sortOptionsOffers: sortOptions,
    pageSize: (offersData?.pages?.[0] as { pageSize?: number })?.pageSize ?? 28,
    regularOffersFilteredAndSorted: allOffersWithSession,
    isLoadingOffers: offersIsLoading || isLoadingCategories,
    fetchNextPage: hasNextPage ? fetchNextPage : undefined,
  };
};
