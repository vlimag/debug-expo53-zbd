import React, { memo, useCallback, useMemo } from 'react';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../icon';
import { AnimatedTouchable } from '../animated-touchable';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Theme
import { colors, spacing, typo } from '../../theme';

// Assets
import btcImg from '../../assets/images/bitcoin.png';

// Utils
import { navigate } from '../../router/navigation-service';
import { getCurrencySymbol, satsPerFiatUnit } from '../../utils/amounts';

// Constants
import { ICONS } from '../../constants/icons';
import { SATS_CONVERTER_ROUTE } from '../../constants/routes';
import { SATS_CONVERTER_HOME_TOOL_WRAPPER } from '../../constants/tests';

// Selectors
import { selectPreferredCurrencyISOCode, selectWalletUsdToCurrencyRate } from '../../selectors/wallet';
import { selectSettings } from '../../selectors/settings';
import { selectFiatBTCUSD } from '../../selectors/fiat';

const SmallCard = styled(AnimatedTouchable)`
  padding: 13px 14px 11px 14px;
  border-radius: ${spacing.base}px;
  flex-grow: 1;
  align-items: center;
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme?.colors.walletCards};
  min-width: 152px;
  max-height: 105px;
  flex-direction: row;
  justify-content: flex-start;
`;

const CardText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.regular};
  font-size: ${typo.size.middle}px;
`;

const ConverterWrapper = styled.View`
  background-color: ${colors.magicBlue};
  padding: 4px 12px;
  border-radius: 20px;
`;

const ConverterLabel = styled(PrimaryLabel)`
  color: ${colors.white};
  font-size: ${typo.size.tiny}px;
`;

const LeftWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  flex-grow: 1;
`;

const Image = styled(FastImage)`
  width: 25px;
  height: 25px;
  margin-right: 13px;
`;

export const SatsConverterToolCard = memo(() => {
  const preferredCurrencyISOCode = useSelector(selectPreferredCurrencyISOCode);
  const settings = useSelector(selectSettings);
  const btcPrice = useSelector(selectFiatBTCUSD);
  const usdToCurrencyRate = useSelector(selectWalletUsdToCurrencyRate);

  const navigateConverter = useCallback(() => navigate(SATS_CONVERTER_ROUTE), []);

  const formattedSatsPerFiatUnit = useMemo(() => {
    return Math.floor(Number(satsPerFiatUnit())).toLocaleString();
  }, [btcPrice, usdToCurrencyRate]);

  const currencySymbol = useMemo(
    () => getCurrencySymbol({ code: preferredCurrencyISOCode }),
    [preferredCurrencyISOCode, settings]
  );

  const handleBtnText = useMemo(
    () => `${currencySymbol}1 = ${formattedSatsPerFiatUnit} sats`,
    [currencySymbol, formattedSatsPerFiatUnit, btcPrice, usdToCurrencyRate]
  );

  return (
    <SmallCard onPress={navigateConverter} testID={SATS_CONVERTER_HOME_TOOL_WRAPPER}>
      <LeftWrapper>
        <Image source={btcImg} />
        <CardText>
          {`Sats to ${preferredCurrencyISOCode}`}
          <Icon name={ICONS.ARROW_RIGHT} />
        </CardText>
      </LeftWrapper>
      <ConverterWrapper>
        <ConverterLabel>{handleBtnText}</ConverterLabel>
      </ConverterWrapper>
    </SmallCard>
  );
});
