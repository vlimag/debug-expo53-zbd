/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState, useEffect, ReactNode } from 'react';
import { TouchableOpacity } from 'react-native';
import { FlatList, RefreshControl } from 'react-native-gesture-handler';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Intercom, { Space } from '@intercom/intercom-react-native';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { CashoutCard } from '../components/cash-out/card';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { AnimatedTouchable } from '../components/animated-touchable';

// Constants
import { ICONS } from '../constants/icons';
import { colors, spacing, typo } from '../theme';
import {
  LINK_LIGHTNING_ADDR_ROUTE,
  CASH_APP_GUIDE_ROUTE,
  CASH_OUT_RADIAL_ROUTE,
  LINKING_PARTNER_ROUTE,
  LOCATION_SETTINGS_ROUTE,
  WEB_VIEW_ROUTE,
  CASHOUT_TO_CASHAPP_ROUTE,
} from '../constants/routes';
import {
  bitrefillRef,
  CASHOUT_OPTIONS,
  injectedBitrefillJS,
  HUBDB_PROVIDER_LOGO,
  CashoutType,
} from '../constants/cash-out';
import { BITNOB_TYPE } from '../constants/account-linking';
import { RESIZE_COVER } from '../constants/image';
import images from '../theme/images';
import { APPLE_TYPE } from '../constants/auth';
import { RESTRICTED_FEATURES } from '../constants/compliance';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectAccount } from '../selectors/account';
import { selectLinkedAccounts } from '../selectors/linked-accounts';
import { selectWallet, selectWalletStateConfig } from '../selectors/wallet';

// Services & Utils
import { goBack, navigate, navigateCloseSheet } from '../router/navigation-service';
import { turnDashIntoCamer } from '../utils/string';
import { formatFiatValueToCurrency } from '../utils/amounts';
import { handleInvoice } from '../utils/cash-out';
import { getEmailDomain, getEmailUsername } from '../utils/user';
import { getLocationData } from '../utils/location';

// Actions
import { loadBottomSheetComponent } from '../actions/in-app-bottom-sheet';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { usePreferences } from '../hooks/query/usePreferences';
import { useAppDispatch } from '../hooks/redux';
import { useCashoutOptions } from '../hooks/query/useCashoutOptions';
import { useGeneralLightningProviders } from '../hooks/useGeneralLightningProviders';
import { useScreen } from '../hooks/useScreen';

// Types
import { ComplianceConfigType } from '../types/wallet/status-config';
import { CASHOUT_NAVBAR_FLAG } from '../constants/tests';

const Wrapper = styled.View`
  flex: 1;
`;

const CardWrapper = styled.View<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth}px;
  padding: 0 ${spacing.base * 2}px;
  align-items: center;
`;

const Header = styled.Text`
  font-size: ${typo.size.large}px;
  text-align: center;
  font-family: ${typo.main.whyteBold};
  line-height: 34px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const BaseText = styled.Text`
  text-align: center;
  font-size: ${typo.size.medium}px;
  margin-bottom: ${spacing.base * 2}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const LinkLabel = styled.Text`
  text-align: center;
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const FlagImg = styled(Animated.Image)`
  width: 30px;
  height: 30px;
  border-radius: 200px;
`;

const MicarWrapper = styled.View`
  margin-top: ${spacing.base * 2}px;
  gap: ${spacing.base * 2}px;
  align-items: center;
  justify-content: center;
`;

const MicarLabel = styled(PrimaryLabel)`
  text-align: center;
  font-size: ${typo.size.tiny}px;
  max-width: 90%;
`;

const MicarLabelUnderLined = styled(MicarLabel)`
  text-decoration: underline;
`;

const CountryFlagComponent = ({
  jurisdictionFlag,
  locationFlagImageUrl,
}: {
  jurisdictionFlag: boolean | ReactNode;
  locationFlagImageUrl?: string;
}) => {
  if (!jurisdictionFlag && !locationFlagImageUrl) return null;

  const handleLocationPress = () => {
    if (jurisdictionFlag) return;
    navigate(LOCATION_SETTINGS_ROUTE);
  };

  return (
    <TouchableOpacity onPress={handleLocationPress} testID={CASHOUT_NAVBAR_FLAG}>
      <FlagImg
        entering={FadeIn}
        source={jurisdictionFlag ? jurisdictionFlag : { uri: locationFlagImageUrl }}
        resizeMode={RESIZE_COVER}
      />
    </TouchableOpacity>
  );
};

const FooterComponent = ({ complianceConfig }: { complianceConfig: ComplianceConfigType }) => {
  return (
    <>
      {complianceConfig[RESTRICTED_FEATURES.LNURL_LINK] && (
        <TouchableOpacity style={{ padding: spacing.base * 3 }} onPress={() => navigate(LINK_LIGHTNING_ADDR_ROUTE)}>
          <LinkLabel>Link Lightning Address</LinkLabel>
        </TouchableOpacity>
      )}
      {complianceConfig[RESTRICTED_FEATURES.MICAR_DISCLAIMER] && (
        <MicarWrapper>
          <MicarLabel>{`ZBD only supports cash out to the above wallet providers. \n You can request additional providers to be added.`}</MicarLabel>
          <AnimatedTouchable onPress={() => Intercom.presentSpace(Space.home)}>
            <MicarLabelUnderLined>Contact Us</MicarLabelUnderLined>
          </AnimatedTouchable>
        </MicarWrapper>
      )}
    </>
  );
};

export const WithdrawScreen = () => {
  const { screenWidth } = useScreen();
  const linkedAccounts = useSelector(selectLinkedAccounts);
  const [location, setLocation] = useState(null);
  const wallet = useSelector(selectWallet);
  const theme = useSelector(selectTheme);
  const { preferences } = usePreferences();
  const dispatch = useAppDispatch();
  const [listData, setListData] = useState([]);
  const { data: cashoutData, isFetching } = useCashoutOptions();
  const complianceConfig = useSelector(selectWalletStateConfig);

  const {
    data: { email, oauthType },
  } = useSelector(selectAccount);
  const generalLightningProviders = useGeneralLightningProviders();
  useAndroidBackButton();
  const getLocation = async () => {
    if (!preferences?.country) return;
    const locationData = await getLocationData(preferences?.country);
    setLocation(locationData);
  };

  useEffect(() => {
    getLocation();
  }, [preferences]);

  const navigateThirdyPartyGuide = (partner) =>
    navigateCloseSheet(CASH_APP_GUIDE_ROUTE, {
      partner,
    });

  const handleNavigateCashOut = async (partner) => {
    if (partner?.partner_platform_identifier) partner.type = partner.partner_platform_identifier;
    navigateCloseSheet(CASH_OUT_RADIAL_ROUTE, {
      partner,
    });
  };

  const handleNavigateAccountLinking = async (partner) => {
    navigateCloseSheet(LINKING_PARTNER_ROUTE, {
      partner,
      isBitnob: partner.isBitnob,
      isHome: true,
    });
  };

  const handlePartnerData = (el: Record<string, any>) => {
    const linkedDomains = linkedAccounts.userLinkedAddresses.map((addr) => `@${addr.lnAddress?.split('@')?.[1]}`);
    const isLinked = linkedDomains?.includes(el.partner_lightning_address);
    const isBitnob = el.type?.toUpperCase() === BITNOB_TYPE;
    return {
      isLinked,
      ...linkedAccounts.userLinkedAddresses.find((addr) => addr.type === el.partner_platform_identifier?.toUpperCase()),
      isBitnob,
      hideRightIcon: !isLinked,
      onPress: () => {
        if (el.type === CashoutType.Bitrefill) return handleNavigateBitrefill(el.bitrefill_url);

        if (el.type === CashoutType.CashApp) {
          return navigate(CASHOUT_TO_CASHAPP_ROUTE);
        }

        if (el.type === CashoutType.Binance) {
          return navigateThirdyPartyGuide({ ...el, type: turnDashIntoCamer(el.type), name: 'Binance' });
        }

        if (el.type === CashoutType.Kraken) {
          return navigateThirdyPartyGuide({ ...el, type: turnDashIntoCamer(el.type), name: 'Kraken' });
        }

        if (el.type === CashoutType.Coinbase) {
          return navigateThirdyPartyGuide({ ...el, type: turnDashIntoCamer(el.type), name: 'Coinbase' });
        }

        if (el.type !== CashoutType.SuggestedApp && el.type !== CashoutType.Bitnob) {
          return navigateThirdyPartyGuide({ ...el, type: turnDashIntoCamer(el.type) });
        }

        if (isLinked) return handleNavigateCashOut(el);
        return handleNavigateAccountLinking({ ...el, isBitnob });
      },
    };
  };

  const handleNavigateBitrefill: (...args: Array<any>) => any = async (uri: string) => {
    const urlParams = {
      ref: bitrefillRef,
      email: '',
      paymentMethod: 'lightning',
      theme: theme.type.toLowerCase(),
      utm_source: 'ZBDWALLET',
    };
    if (oauthType !== APPLE_TYPE) urlParams.email = email;
    const queryString = new URLSearchParams(urlParams).toString();
    const finalUrl = `${uri}?${queryString}`;
    navigateCloseSheet(WEB_VIEW_ROUTE, {
      injectedJS: injectedBitrefillJS,
      title: formatFiatValueToCurrency(
        wallet?.data?.preferredCurrencyBalance || 0,
        wallet?.data?.preferredCurrencyISOCode
      ),
      uri: finalUrl,
      onMessage: async (e) =>
        await handleInvoice({
          messageData: e.nativeEvent.data,
          loadBottomSheetComponent: (params) => dispatch(loadBottomSheetComponent(params)),
          wallet,
          theme,
          oauthType,
        }),
    });
  };

  const setListHandler = () => {
    const cashoutOptionCards = cashoutData.map((el, index) => (
      <CashoutCard
        secBg
        hideRightIcon
        title={el.title}
        key={`option-${index}`}
        isSuggested={el.type !== CASHOUT_OPTIONS.BINANCE}
        wrapperStyles={{
          marginBottom: spacing.base * 2,
        }}
        description={el.subtitle}
        logo={
          el.image
            ? {
                uri: el.image,
              }
            : ''
        }
        {...handlePartnerData(el)}
      />
    ));
    const totalListData = [
      ...cashoutOptionCards,
      ...((!complianceConfig[RESTRICTED_FEATURES.CASHOUT_RESTRICTIONS] &&
        generalLightningProviders?.map((el, index) => (
          <CashoutCard
            key={`${index}-ln-providers`}
            title={getEmailUsername(el.lnAddress)}
            description={`@${getEmailDomain(el.lnAddress)}`}
            isKnownProvider={!el.isCustom}
            hideRightIcon
            wrapperStyles={{
              marginBottom: spacing.base * 2,
            }}
            secBg
            isLinked
            logo={
              el?.values?.[HUBDB_PROVIDER_LOGO]
                ? {
                    uri: el.values[HUBDB_PROVIDER_LOGO]?.url,
                  }
                : images.generalLNAddressLogo
            }
            onPress={() => handleNavigateCashOut(el)}
          />
        ))) ||
        []),
      ...((complianceConfig[RESTRICTED_FEATURES.LIGHTNING_NETWORK_WITHDRAWAL] && [
        <CashoutCard
          secBg
          key="lnaddress-card"
          title="Lightning Network"
          hideRightIcon
          wrapperStyles={{
            marginBottom: spacing.base * 2,
          }}
          description="Withdraw sats with a lightning invoice"
          logo={images.lnNetwork}
          onPress={() =>
            navigateThirdyPartyGuide({
              type: CASHOUT_OPTIONS.LN_ADDRESS,
              localImage: images.lnNetwork,
              name: 'Lightning Network',
            })
          }
        />,
      ]) ||
        []),
    ];
    setListData(totalListData);
  };

  useEffect(() => {
    if (cashoutData?.length) setListHandler();
  }, [linkedAccounts, cashoutData]);

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        RightComp={() => (
          <CountryFlagComponent
            jurisdictionFlag={complianceConfig[RESTRICTED_FEATURES.JURISDICTION_FLAG]}
            locationFlagImageUrl={location?.flag_image?.url}
          />
        )}
        title="Transfer"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
      />
      <TopPadding />
      <Wrapper theme={theme}>
        <FlatList
          ListHeaderComponent={() => (
            <>
              <Header>Transfer</Header>
              <BaseText>Select a method to transfer sats</BaseText>
            </>
          )}
          ListFooterComponent={() => <FooterComponent complianceConfig={complianceConfig} />}
          style={{
            marginTop: 20,
          }}
          data={listData}
          refreshing={isFetching}
          refreshControl={<RefreshControl refreshing={isFetching} tintColor={colors.magicBlue} />}
          keyExtractor={({ index }) => index}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <CardWrapper $screenWidth={screenWidth} key={index}>
              {item}
            </CardWrapper>
          )}
        />
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
