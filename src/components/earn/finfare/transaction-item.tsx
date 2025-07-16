import React, { memo, useCallback, useEffect } from 'react';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';

// Actions
import { fetchBTCUSD } from '../../../actions/fiat-price';

// Selectors
import { selectFiatBTCUSD, selectFiatIsFetching } from '../../../selectors/fiat';

// Components
import { AnimatedTouchable } from '../../animated-touchable';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { Icon } from '../../icon';
import { StatusIconWrapper, StatusText, StatusWrapper } from './offer/styled';

// Constants
import { colors, spacing, typo } from '../../../theme';
import {
  FinfareOfferLocationDescriptionMap,
  FinfareTransactionDescriptionMap,
  FinfareTransactionStatus,
} from '../../../constants/shopping';
import { SHOPPING_TRANSACTION_DETAILS_ROUTE } from '../../../constants/routes';
import { ICONS, REMIX } from '../../../constants/icons';
import { LIGHT_THEME } from '../../../constants/themes';

// Utils
import { truncate } from '../../../utils/string';
import { navigate } from '../../../router/navigation-service';
import { formatFiat, formatMsatToSat, formatSats } from '../../../utils/amounts';

// Services
import { currencyToSatsFast } from '../../../services/currency';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';

// Types
import { ShoppingTransactionType } from '../../../types/shopping/user';

const Wrapper = styled.View`
  position: relative;
  display: flex;
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.background};
  border-bottom-color: ${({ theme }) => theme.colors.neutralBorder};
  border-bottom-width: 1px;
  gap: 14px;
  padding: ${spacing.base * 1.5}px ${spacing.base * 3}px;
  justify-content: justify-start;
  align-items: center;
`;

const ImageWrapper = styled.View`
  width: 36px;
  height: 36px;
  justify-content: center;
  position: relative;
`;

const PrimaryText = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  max-height: ${typo.size.middle * 3}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const LeftSideBody = styled.View`
  flex-direction: column;
  align-items: flex-start;
  flex: 1;
  gap: 5px;
`;

const RightSideBody = styled.View`
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-end;
  gap: 4px;
`;

const TxType = styled(PrimaryLabel)`
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.dark : theme.colors.listItemDescription)};
`;

const SatsText = styled(PrimaryLabel)`
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.darkGray3 : colors.lightGray3)};
  font-size: ${typo.size.nano}px;
`;

const SatsAmountLabel = memo(({ item }: { item: ShoppingTransactionType }) => {
  const btcUsdRate = useSelector(selectFiatBTCUSD);
  const fiatIsFetching = useSelector(selectFiatIsFetching);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (btcUsdRate === '' && !fiatIsFetching) dispatch(fetchBTCUSD());
  }, [btcUsdRate, fiatIsFetching, dispatch]);

  const calculateSatsAmount = useCallback(() => {
    if (item.status === FinfareTransactionStatus.earned) {
      return `${formatMsatToSat(item.zbd_tx_amount)} sats`;
    }
    if (btcUsdRate) {
      const satsTxAmount = currencyToSatsFast({ price: Number(btcUsdRate), amount: item.user_revenue_usd });
      return `Est. ${formatSats(satsTxAmount)} sats`;
    }
    return '';
  }, [item.status, item.zbd_tx_amount, item.user_revenue_usd, btcUsdRate]);

  return <SatsText>{calculateSatsAmount()}</SatsText>;
});

const StatusIcon = ({ status }: { status: FinfareTransactionStatus }) => {
  let iconName: string;
  let iconBg: string;

  switch (status) {
    case FinfareTransactionStatus.pending: {
      iconName = ICONS.RMX_CLOCK_FILLED;
      iconBg = colors.orange;
      break;
    }
    case FinfareTransactionStatus.earned: {
      iconName = ICONS.RMX_CHECK;
      iconBg = colors.lime;
      break;
    }
    case FinfareTransactionStatus.cancelled:
    default: {
      iconName = ICONS.RMX_CLOSE;
      iconBg = colors.red3;
      break;
    }
  }

  return (
    <StatusWrapper>
      <StatusIconWrapper $background={iconBg}>
        <Icon name={iconName} type={REMIX} size={14} />
      </StatusIconWrapper>
      <StatusText>{FinfareTransactionDescriptionMap[status]}</StatusText>
    </StatusWrapper>
  );
};

export const FinfareTransactionItem = ({ item }: { item: ShoppingTransactionType }) => {
  if (!item) return null;

  const onPressHandler = () => navigate(SHOPPING_TRANSACTION_DETAILS_ROUTE, { transaction: item });

  return (
    <AnimatedTouchable onPress={onPressHandler}>
      <Wrapper>
        <ImageWrapper>
          <FastImage
            style={{
              width: 36,
              height: 36,
              borderRadius: 36,
            }}
            source={{ uri: item.custom_brand_logo_img_url || item.brand_logo_img_url }}
          />
        </ImageWrapper>
        <LeftSideBody>
          <PrimaryText>{truncate(item.brand_name, 20)}</PrimaryText>
          <TxType>{FinfareOfferLocationDescriptionMap[item.offer_type]}</TxType>
          <StatusIcon status={item.status} />
        </LeftSideBody>
        <RightSideBody>
          <PrimaryText>{formatFiat(item.user_revenue_usd)}</PrimaryText>
          <SatsAmountLabel item={item} />
        </RightSideBody>
      </Wrapper>
    </AnimatedTouchable>
  );
};
