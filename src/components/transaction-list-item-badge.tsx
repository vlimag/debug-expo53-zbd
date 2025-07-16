import React, { PureComponent } from 'react';
import * as Animatable from 'react-native-animatable';
import { View, Image, Platform, ActivityIndicator } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Icon } from './icon';

// Constants
import { defaultZUserImage } from '../constants/zebedee';
import { PLATFORM_IOS } from '../constants/platform';
import { LIGHT_THEME } from '../constants/themes';
import { ICONS } from '../constants/icons';
import {
  MOONPAY_TOPUP,
  EXTENSION_APPS,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  TRANSACTION_SOURCE_APPS,
  CREATE_VOUCHER,
} from '../constants/transactions';
import { colors } from '../theme';
import { images } from '../constants/images';

// Utils
import { TransactionDetailsType } from '../utils/list-item';

// Assets
import bitstampBInverseLogo from '../assets/images/integrations/bitstamp-b-inverse.png';
import bitstampBLogo from '../assets/images/integrations/bitstamp-b.png';
import telegramIcon from '../assets/images/integrations/telegram-badge.png';
import discordIcon from '../assets/images/integrations/discord-badge.png';
import voucherBadge from '../assets/images/voucher-badge.png';

// Types
import type { CommonCounterpartyType } from '../types/peer-payment';

export type TransactionBadgeProps = {
  type: string;
  status: string;
  sourceApp: string | null | undefined;
  counterparty: CommonCounterpartyType | null | undefined;
  listItemDetails: TransactionDetailsType;
  theme: Record<string, any>;
  styles: Record<string, any>;
};

export class TransactionBadge extends PureComponent<TransactionBadgeProps> {
  renderDiscordIcon: () => any = () => {
    const { styles, theme } = this.props;
    return (
      <View
        style={[
          styles.discordBadgeIconWrapper,
          {
            backgroundColor: theme.colors.discordBadgeBackground,
          },
        ]}
      >
        <Image source={discordIcon} style={styles.discordBadgeImage} />
      </View>
    );
  };
  renderTelegramIcon: () => any = () => {
    const { styles, theme } = this.props;
    return (
      <View
        style={[
          styles.telegramBadgeIconWrapper,
          {
            backgroundColor: theme.colors.telegramBadgeBackground,
          },
        ]}
      >
        <Image source={telegramIcon} style={styles.telegramBadgeImage} />
      </View>
    );
  };
  renderBitstampIcon: () => any = () => {
    const { theme, styles, status } = this.props;
    return (
      <View
        style={[
          styles.bitstampIconWrapper,
          {
            backgroundColor: theme.colors.bitstampLogoBackground,
          },
        ]}
      >
        <Image
          source={theme.type === LIGHT_THEME ? bitstampBInverseLogo : bitstampBLogo}
          style={styles.bitstampBLogo}
        />
        {status === TRANSACTION_STATUS.PENDING && (
          <View style={styles.bitstampLoaderWrapper}>
            <ActivityIndicator size={20} color={'#fff'} />
          </View>
        )}
      </View>
    );
  };
  renderZIcon: () => any = () => {
    const { styles } = this.props;
    return (
      <View
        style={[
          styles.defaultZBadgeIconWrapper,
          {
            backgroundColor: colors.black,
          },
        ]}
      >
        <Icon name={ICONS.Z_ZEB_LOGO} color={colors.white} size={20} />
      </View>
    );
  };
  renderPeerPaymentIcon: () => any = () => {
    const { styles, counterparty } = this.props;
    const imageSource =
      counterparty && counterparty.image && String(counterparty.image).includes('http')
        ? counterparty.image
        : defaultZUserImage;
    return (
      <View style={styles.userImageWrapper}>
        <Image
          style={styles.userImage}
          source={{
            uri: imageSource,
          }}
        />
      </View>
    );
  };
  renderLinkedAccountsIcon: ({ type, width }: { type: string; width: number }) => React.JSX.Element = ({
    type,
    width,
  }) => {
    const { styles, theme } = this.props;
    const source = type === MOONPAY_TOPUP ? images.moonpay2 : images.bipaLogo2;
    const style = { ...styles.linkedAccountImage, width: type === MOONPAY_TOPUP ? undefined : 30 };
    if (width) style.width = width;
    return (
      <View
        style={{
          ...styles.linkedAccountBadgeWrapper,
          borderColor: theme.colors.neutralBorder,
          backgroundColor: type === MOONPAY_TOPUP ? colors.moonpayBrand : 'transparent',
        }}
      >
        <Image style={style} source={source} />
      </View>
    );
  };
  renderExtensionBadge: (arg0: string) => any = (source) => {
    const { DISCORD, TELEGRAM } = TRANSACTION_SOURCE_APPS;

    switch (source) {
      case DISCORD:
        return this.renderDiscordIcon();

      case TELEGRAM:
        return this.renderTelegramIcon();

      default:
        return this.renderZIcon();
    }
  };
  selectTransactionBadge: () => any = () => {
    const { type, status, sourceApp, listItemDetails, styles } = this.props;
    const { BTS_TOP_UP, PEER_PAYMENT } = TRANSACTION_TYPES;
    const isTxFromExtensionApp = EXTENSION_APPS.includes(sourceApp);
    const categoryCircleStyles = [
      styles.categoryCircle,
      {
        backgroundColor: listItemDetails.bgColor,
      },
      Platform.OS === PLATFORM_IOS && {
        paddingLeft: 5,
      },
    ];

    if (isTxFromExtensionApp) {
      return this.renderExtensionBadge(sourceApp || '');
    }

    const IconWrapper = () =>
      status === TRANSACTION_STATUS.PENDING ? (
        <Animatable.View animation="rotate" easing="linear" duration={9000} iterationCount="infinite">
          <Icon name={listItemDetails.iconName} color={colors.white} size={20} />
        </Animatable.View>
      ) : (
        <Icon name={listItemDetails.iconName} color={colors.white} size={20} />
      );

    switch (type) {
      case BTS_TOP_UP:
        return this.renderBitstampIcon();

      case TRANSACTION_SOURCE_APPS.BROWSER_EXTENSION:
      case PEER_PAYMENT:
        return this.renderPeerPaymentIcon();

      case MOONPAY_TOPUP:
        return this.renderLinkedAccountsIcon({
          type: MOONPAY_TOPUP,
          width: 20,
        });

      case CREATE_VOUCHER:
        return (
          <FastImage
            source={voucherBadge}
            style={{
              height: 36,
              width: 36,
            }}
          />
        );

      default:
        return <View style={categoryCircleStyles}>{IconWrapper()}</View>;
    }
  };

  render(): any {
    const { styles } = this.props;
    return <View style={styles.categoryWrapper}>{this.selectTransactionBadge()}</View>;
  }
}
