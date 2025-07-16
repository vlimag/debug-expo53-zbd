import { usePromoCard } from './usePromoCard';

export type Props = {
  type?: string | Array<string>;
  callingBackOnFinish?: boolean;
};

/**
 * Manages using usePromoCard() (currently renders promo cards in the Earn screen) and
 *
 * @remarks
 * "shouldRenderPromo" is only  returned by usePromoCard() and it relates to animating out the
 * component that is being rendered.
 */
export const usePromo = ({ type = '', callingBackOnFinish = true }: Props) => {
  const { shouldRenderPromo, onPromoFinished, promoData, isLoading } = usePromoCard(type, callingBackOnFinish);
  return {
    shouldRenderPromo,
    onPromoFinished,
    promoData,
    isLoading,
  };
};
