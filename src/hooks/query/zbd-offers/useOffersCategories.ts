import { useQuery } from 'react-query';

// Services
import { getZbdOffersCategories } from '../../../services/api';

// Utils
import { zebe } from '../../../utils/zebe';

// Constants
import { FeaturesEnum } from '../../../constants/analytics';
import { GET_OFFER_CATEGORIES } from '../../../constants/queries';

// Types
import { OfferCategory } from '../../../types/earn/zbd-offers';

export const useOffersCategories = () => {
  const fetchOfferCategories = async () => {
    const [error, result] = await zebe(getZbdOffersCategories());
    if (error) {
      console.log(
        JSON.stringify({
          message: 'Error fetching zbd-offer categories',
          error: String(error),
          feature: FeaturesEnum.ZbdOffers,
        })
      );
      return [];
    }

    const categories = result?.data?.data ?? [];
    return categories
      .sort((a: { order: number }, b: { order: number }) => a.order - b.order)
      .map((category: { name: string }) => category.name);
  };

  const { data: categoriesData, isLoading: categoriesIsLoading } = useQuery({
    queryKey: [GET_OFFER_CATEGORIES],
    queryFn: fetchOfferCategories,
  });

  return {
    isLoadingCategories: categoriesIsLoading,
    offersCategories: [OfferCategory.AllCategories, ...(categoriesData ?? [])],
  };
};
