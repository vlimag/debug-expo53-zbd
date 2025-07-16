/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, StyleSheet, Text, Image } from 'react-native';
import React, { PureComponent } from 'react';
import { PEER_PAYMENT_UPDATE_ACTIONS } from '../constants/peer-payment';
import { MiniButton, MiniButtonSet } from './mini-button';
import { AnimatedTouchable } from './animated-touchable';
import { formatDateTimeUserFriendly } from '../utils/datetime';
import { USER_DETAILS_ROUTE } from '../constants/routes';
import { defaultZUserImage } from '../constants/zebedee';
import { navigate } from '../router/navigation-service';
import { spacing, typo, vars, colors } from '../theme';
import { formatMsatToSat } from '../utils/amounts';
import { alert } from '../utils/alert';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingTop: 2 * spacing.base,
    paddingLeft: 3 * spacing.base,
    paddingRight: 3 * spacing.base,
    paddingBottom: 2 * spacing.base,
    justifyContent: 'space-between',
    borderBottomWidth: vars.borderWidth,
  },
  contents: {
    flex: 1,
    flexDirection: 'row',
  },
  actionsWrapper: {
    flex: 1,
    width: '100%',
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  userImageWrapper: {
    marginRight: 1.5 * spacing.base,
  },
  userImage: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
    backgroundColor: colors.lightGray,
  },
  title: {
    fontSize: typo.size.middle,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.looser,
  },
  description: {
    lineHeight: 1.5 * typo.size.small,
    fontSize: typo.size.small,
    fontFamily: typo.main.medium,
    paddingBottom: 3,
  },
  datetime: {
    flex: 1,
    fontSize: typo.size.mini,
    fontFamily: typo.main.medium,
  },
  valueText: {
    flex: 1,
    textAlign: 'right',
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
  },
  userDetailsWrapper: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  lineWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contentsWrapper: {
    flex: 1,
  },
});

export type PeerPaymentListItemProps = {
  id: string;
  type: string;
  theme: Record<string, any>;
  amount: string;
  account: Record<string, any>;
  comment: string;
  senderId: string;
  createdAt: string;
  creatorId: string;
  receiverId: string;
  secondary?: Boolean;
  peerPayment: Record<string, any>;
  updatePeerPayments: (...args: Array<any>) => any;
};

export class PeerPaymentListItem extends PureComponent<PeerPaymentListItemProps> {
  handleActionPress: (arg0: string, arg1: string) => void = (peerPaymentId, actionType) => {
    const { updatePeerPayments } = this.props;
    updatePeerPayments(peerPaymentId, actionType);
  };
  handleRemindPress: () => void = () =>
    alert({
      title: 'Not Ready Yet',
      description:
        "This feature is currently under active testing/development. We'll let you know once we activate it.",
    });
  renderActionButtons: () => any = () => {
    const {
      id: peerPaymentId,
      creatorId,
      secondary,
      account: {
        data: { id: userId },
      },
    } = this.props;
    const isCreator = creatorId === userId;
    return isCreator ? (
      <MiniButtonSet>
        <MiniButton secondary={secondary} label="Remind" onPress={this.handleRemindPress} />
        <MiniButton
          label="Cancel"
          secondary={secondary}
          isHighlighted
          onPress={() => this.handleActionPress(peerPaymentId, PEER_PAYMENT_UPDATE_ACTIONS.CANCEL)}
        />
      </MiniButtonSet>
    ) : (
      <MiniButtonSet>
        <MiniButton
          secondary={secondary}
          label="Decline"
          onPress={() => this.handleActionPress(peerPaymentId, PEER_PAYMENT_UPDATE_ACTIONS.DECLINE)}
        />
        <MiniButton
          secondary={secondary}
          label={secondary ? 'Accept' : 'Pay'}
          isHighlighted
          onPress={() => this.handleActionPress(peerPaymentId, PEER_PAYMENT_UPDATE_ACTIONS.SETTLE)}
        />
      </MiniButtonSet>
    );
  };

  render(): any {
    const {
      theme,
      amount,
      comment,
      senderId,
      createdAt,
      receiverId,
      secondary,
      account: { data: userData },
      peerPayment: { recentUsers },
    } = this.props;
    let textType = '';
    let counterPartyUserId;

    if (senderId === userData.id) {
      counterPartyUserId = receiverId;
    } else {
      counterPartyUserId = senderId;
    }

    const recentUser = recentUsers.filter((el) => el.id === counterPartyUserId);

    if (!recentUser.length) {
      return null;
    }

    let sign = '';
    const userDetails = recentUser[0];
    const imageSource =
      userDetails.image && String(userDetails.image).includes('http') ? userDetails.image : defaultZUserImage;

    if (senderId === userData.id) {
      sign = '-';
      textType = `Request from ${userDetails.username}`;
    } else {
      sign = '+';
      textType = `Request to ${userDetails.username}`;
    }

    const handleUserClick = () => {
      navigate(USER_DETAILS_ROUTE, {
        data: {
          username: userDetails.username,
        },
      });
    };

    return (
      <View
        style={[
          styles.wrapper,
          {
            borderBottomColor: theme.colors.listItemBorder,
            backgroundColor: theme.colors.listItemBackground,
          },
        ]}
      >
        <View style={styles.contents}>
          <View style={styles.userDetailsWrapper}>
            <AnimatedTouchable onPress={() => handleUserClick()} style={styles.userImageWrapper}>
              <Image
                style={styles.userImage}
                source={{
                  uri: imageSource,
                }}
              />
            </AnimatedTouchable>
            <View style={styles.contentsWrapper}>
              <View
                style={{
                  flexDirection: secondary ? 'row' : 'column',
                }}
              >
                <Text
                  style={[
                    styles.description,
                    {
                      color: secondary ? theme.colors.textPrimary : theme.colors.listItemDescription,
                      fontFamily: secondary ? typo.main.whyteBold : typo.main.whyteRegular,
                    },
                  ]}
                >
                  {textType}
                </Text>
                {secondary && (
                  <Text
                    style={[
                      styles.valueText,
                      {
                        color: theme.colors.listItemText,
                      },
                    ]}
                  >
                    {`${sign}${formatMsatToSat(amount)} sats`}
                  </Text>
                )}
              </View>
              {!secondary && (
                <Text
                  style={[
                    styles.title,
                    {
                      color: theme.colors.listItemText,
                    },
                  ]}
                >
                  {comment || 'Pending'}
                </Text>
              )}
              <View style={{ ...styles.lineWrapper, marginTop: secondary ? -4 : 5 }}>
                <Text
                  style={[
                    styles.datetime,
                    {
                      color: theme.colors.listItemDescription,
                    },
                  ]}
                >
                  {formatDateTimeUserFriendly(createdAt)}
                </Text>
                {!secondary && (
                  <Text
                    style={[
                      styles.valueText,
                      {
                        color: theme.colors.listItemText,
                      },
                    ]}
                  >
                    {`${sign}${formatMsatToSat(amount)} sats`}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
        <View style={{ ...styles.actionsWrapper, paddingLeft: secondary ? 0 : vars.transactionDetailCircleSize + 10 }}>
          {this.renderActionButtons()}
        </View>
      </View>
    );
  }
}
