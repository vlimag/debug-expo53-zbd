import React, { memo, useCallback, useMemo } from 'react';
import { Text, View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTheme } from 'styled-components/native';
import { defaultZUserImage } from '../../constants/zebedee';
import { spacing, vars, typo } from '../../theme';
import { ICONS } from '../../constants/icons';
import { Icon } from '../icon';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 3 * spacing.base,
    paddingVertical: 2.5 * spacing.base,
    borderBottomWidth: vars.borderWidth,
  },
  labelWrapper: {
    width: '100%',
    flexDirection: 'row',
  },
  detailsWrapper: {
    flex: 1,
  },
  label: {
    flex: 1,
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.looser,
  },
  value: {
    fontSize: typo.size.small,
    fontFamily: typo.main.medium,
    letterSpacing: typo.letterSpacing.loose,
  },
  userDetailsWrapper: {
    marginLeft: -5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  userNoImageAvatarWrapper: {
    marginRight: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
    width: 38,
    height: 38,
  },
  userImageAvatarWrapper: {
    marginRight: 15,
    overflow: 'hidden',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
    width: vars.transactionDetailCircleSize,
    height: vars.transactionDetailCircleSize,
  },
  userImageAvatarSource: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});

export type TagListItemProps = {
  name: string;
  email?: string;
  value: Record<string, any>;
  image?: string | null | undefined;
  username: string;
  selected: boolean;
  onPress?: (value: any) => void;
  highlightValue?: boolean;
  testID?: string;
  accessibilityLabel?: string;
};

export const TagListItem: React.FC<TagListItemProps> = memo(
  ({ name, value, image, onPress, username, selected, testID, accessibilityLabel }) => {
    const theme = useTheme();
    const userImage = useMemo(() => (image && image !== '' ? image : defaultZUserImage), [image]);

    const handlePress = useCallback(() => {
      if (onPress) {
        onPress(value);
      }
    }, [onPress, value]);

    const renderUserImage = useMemo(
      () => (
        <>
          {!selected ? (
            <View
              style={[
                styles.userImageAvatarWrapper,
                {
                  borderColor: theme.colors.listItemBorder,
                  backgroundColor: theme.colors.listItemBorder,
                },
              ]}
            >
              <Image
                style={styles.userImageAvatarSource}
                source={{
                  uri: userImage,
                }}
              />
            </View>
          ) : (
            <View
              style={[
                styles.userNoImageAvatarWrapper,
                {
                  backgroundColor: theme.colors.peerPaymentSelectedStateIcon,
                },
              ]}
            >
              <Icon size={24} name={ICONS.CHECK} color={theme.colors.peerPaymentSelectedStateCheck} />
            </View>
          )}
        </>
      ),
      [
        selected,
        theme.colors.listItemBorder,
        theme.colors.peerPaymentSelectedStateIcon,
        theme.colors.peerPaymentSelectedStateCheck,
        userImage,
      ]
    );

    const renderUserDetails = useMemo(
      () => (
        <View style={styles.detailsWrapper}>
          <View style={styles.labelWrapper}>
            <Text
              style={[
                styles.label,
                {
                  color: theme.colors.listItemText,
                },
              ]}
            >{`${username}`}</Text>
          </View>
          <Text
            style={[
              styles.value,
              {
                color: theme.colors.listItemDescription,
              },
            ]}
          >
            {name}
          </Text>
        </View>
      ),
      [name, username, theme.colors.listItemText, theme.colors.listItemDescription]
    );

    return (
      <TouchableOpacity
        activeOpacity={onPress ? 0.7 : 1}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={[
          styles.wrapper,
          {
            borderBottomColor: theme.colors.listItemBorder,
            backgroundColor: theme.colors.listItemBackground,
          },
        ]}
        onPress={handlePress}
      >
        <View style={styles.userDetailsWrapper}>
          {renderUserImage}
          {renderUserDetails}
        </View>
      </TouchableOpacity>
    );
  }
);
