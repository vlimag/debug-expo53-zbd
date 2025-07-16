import { useCallback, useMemo, useState } from 'react';
import moment from 'moment';

// Hooks
import { usePromos } from '../query/usePromos';

// Constants
import { colors } from '../../theme';

// Types
import { EarnPromo } from '../../types/earn-promo';

// Utils
import { isString } from '../../utils/type';

/**
 * To be used exclusively in the Earn screen.
 *
 * @param type "bitlabs", "adjoe", "adgate", etc - can also be an array
 * array is because for the SURVEYS card we have to show a promo if we're running a promo for either Bitlabs or Tap
 * @param callingBackOnFinish if you will not call onPromoFinished and just want a flag to know
 * whether the promo has finished pass false. defaults to true.
 *
 * @remarks
 * "callingBackOnFinish" is true by default to allow us to for example to run an animation once
 * the promo has expired and only then do we stop rendering the promo. In cases where we don't want
 * to perform any animation pass false to it to just rely on the promo end date.
 */
export const usePromoCard = (type: string | Array<string>, callingBackOnFinish = true) => {
  const { data: promos, isLoading } = usePromos();

  const handleData = useCallback(() => {
    if (Array.isArray(promos)) {
      const parsedData = promos.map((entry) => {
        if (
          !entry ||
          !entry.end_date ||
          !entry.start_date ||
          !moment.utc().isBetween(moment.utc(entry.start_date), moment.utc(entry.end_date))
        )
          return null;
        return {
          id: entry.offerwall,
          type: entry.offerwall,
          imgSrc: entry.card_graphic_url,
          color: colors.lime,
          startDate: moment.utc(entry.start_date).toDate(),
          endDate: moment.utc(entry.end_date).toDate(),
          bonus: entry.bonus_amount,
          untilDate: moment.utc(entry.end_date).format('MMM Do'),
        };
      });

      // ensure all the properties are populated
      const validatedData = parsedData.filter(
        (entry) =>
          entry &&
          entry.id &&
          entry.type &&
          entry.color &&
          entry.startDate &&
          entry?.endDate &&
          moment.utc().isAfter(entry?.startDate) &&
          moment.utc().isBefore(entry?.endDate) &&
          entry.bonus
      );

      return {
        promos: validatedData.reduce<Record<string, EarnPromo>>((prev, curr) => {
          prev[curr.type] = curr;
          return prev;
        }, {}),
        numberOfPromos: validatedData.length,
      };
    }
  }, [promos]);

  const promoData = useMemo(() => {
    const typeIsString = isString(type);
    const formattedData = handleData();
    let promo = typeIsString ? formattedData?.promos?.[type] : undefined;
    if (!typeIsString) {
      for (let i = 0; i < type.length; i++) {
        promo = formattedData?.promos?.[type[i]];
        if (promo) break;
      }
    }
    return promo;
  }, [promos]);

  const isValidPromo =
    promoData && moment.utc().isBefore(promoData.endDate) && moment.utc().isAfter(promoData.startDate);
  const [renderPromo, setRenderPromo] = useState(Boolean(promoData && isValidPromo));

  const onPromoFinished = useCallback(() => setRenderPromo(false), []);

  return {
    shouldRenderPromo: callingBackOnFinish ? renderPromo : Boolean(promoData && isValidPromo),
    onPromoFinished,
    promoData,
    isLoading,
  };
};
