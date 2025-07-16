import React, { memo, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';

// Constants
import { vars } from '../theme';
import { CHOOSE_USERS_BTN, PEER_PAYMENT_SCREEN_WRAPPER_ID, RECIPIENT_INPUT } from '../constants/tests';
import { NUM_ALLOWED_PEER_PAYMENT_RECIPIENTS } from '../constants/peer-payment';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { REQUEST_TITLE } from '../constants/payments';
import { HIDDEN_USERS } from '../constants/peer-payments';
import { ICONS } from '../constants/icons';

// Components
import TagInput from '../components/tag-input';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TagListItem } from '../components/tag-input/tag-list-item';
import { BottomActions } from '../components/bottom-actions';
import { TopPadding } from '../components/atoms/top-padding';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';

// Utils
import { debounce } from '../utils/debounce';
import { alert } from '../utils/alert';
import { goBack } from '../router/navigation-service';
import { backHandler } from '../utils/backHandler';

// Types
import { UserType } from '../types/account/user';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },
  details: {
    width: '100%',
    paddingBottom: 50,
  },
  inputWrapper: {
    borderBottomWidth: vars.borderWidth,
  },
  top: {
    width: '100%',
    borderBottomWidth: vars.borderWidth,
  },
  bottom: {
    width: '100%',
  },
});

type Props = {
  account: Record<string, any>;
  fiat: Record<string, any>;
  theme: Record<string, any>;
  route: Record<string, any>;
  navigation: Record<string, any>;
  peerPayment: Record<string, any>;
  lightningAddress: Record<string, any>;
  fetchPeerUsers: (...args: Array<any>) => any;
  createPeerPayments: (...args: Array<any>) => any;
  fetchUsersByUserIds: (...args: Array<any>) => any;
  clearSearchedPeerUser: (...args: Array<any>) => any;
  fetchLightningAddress: (...args: Array<any>) => any;
  selectLightningAddress: (...args: Array<any>) => any;
  setPeerPaymentSearch: (...args: Array<any>) => any;
  setPeerPaymentSelectedUser: (...args: Array<any>) => any;
  clearSearchedLightningAddress: (...args: Array<any>) => any;
  clearSelectedLightningAddress: (...args: Array<any>) => any;
  removeSelectedLightningAddress: (...args: Array<any>) => any;
};
interface TagInputRef {
  deleteTag: (tag: string) => void;
  addTag: (tag: string) => void;
}

const onBackButtonPressAndroid = () => {
  goBack();
  return true;
};

export const PeerPaymentScreen = memo((props: Props) => {
  let tagInput = React.useRef<TagInputRef>(null);
  const {
    clearSearchedPeerUser,
    clearSearchedLightningAddress,
    fetchPeerUsers,
    setPeerPaymentSearch,
    fetchLightningAddress,
    fetchUsersByUserIds,
    // Peer Payments
    setPeerPaymentSelectedUser,
    // Lightning Address
    selectLightningAddress,
    removeSelectedLightningAddress,
    lightningAddress: { searchResult: lnAddressResult, selectedAddresses, isFetching: isFetchingLightningAddress },
    peerPayment: { title, searchUsers, recentUsers, selectedUsers, isFetching: isFetchingPeers },
    theme,
  } = props;

  useEffect(() => {
    backHandler.addEventListener('hardwareBackPress', onBackButtonPressAndroid);
    refreshRecentUsers();
    return () => {
      backHandler.removeEventListener('hardwareBackPress', onBackButtonPressAndroid);
      clearSearchedLightningAddress();
      clearSearchedPeerUser();
    };
  }, []);

  // refreshes recent users incase they change their username
  const refreshRecentUsers = () => {
    if (recentUsers && recentUsers.length > 0) {
      const userIds = recentUsers.map((user) => user.id);
      fetchUsersByUserIds(userIds);
    }
  };
  const handleInputChange = debounce((searchString: string) => {
    let searchItem = String(searchString).toLowerCase();
    // After successfully finding a lightning Address,
    // if the user wishes to retype/find another user we need to clear the
    // search result
    clearSearchedLightningAddress();
    // We must also make sure to only search for Lightning Addresses if we're
    // attempting to make payments, not requests
    const isRequesting = title === REQUEST_TITLE;

    // To define whether to search between peer and lightning address
    // we check whether the @ sign is present in the search string
    if (searchItem.includes('@') && !isRequesting) {
      // Ensure it is a complete internet identifier string before
      // cluelessly searching/GET'ing the APIs
      const splitSearchString = searchItem.split('@');
      const containsUsernameAndDomain = splitSearchString.length === 2;

      // Assuming the string contains both username and domain properly
      if (containsUsernameAndDomain) {
        // Assuming that the domain string properly contains the format `domain.tld`
        const domainAndTLD = splitSearchString[1];
        const domainIsComplete = domainAndTLD.indexOf('.') !== -1;

        if (domainIsComplete) {
          // Ensure the domain is NOT `zbd.gg` (if it is, we need to treat it as
          // an internat peer request)
          if (domainAndTLD === 'zbd.gg') {
            // If it is `username@zbd.gg` then we are going to remove the `@zbd.gg`
            // and let the rest of the flow handle it as normal peer payment
            searchItem = splitSearchString[0];
            setPeerPaymentSearch(searchItem);
          } else {
            // If it is not a `zbd.gg` domain/tld then we handle it like a normal
            // lightning address and query it
            setPeerPaymentSearch(searchItem);
            fetchLightningAddress(searchItem);
            return;
          }
        }
      }
    }

    if (!searchItem || searchItem === '' || searchItem === ' ') {
      clearSearchedPeerUser();
    } else {
      setPeerPaymentSearch(searchItem);
      fetchPeerUsers(searchItem);
    }
  }, 500);
  const handleItemPress = (item: Record<string, any>) => {
    const numSelectedLNAddress = selectedAddresses.length;
    const numSelectedPeers = Object.keys(selectedUsers).length;
    // Check if user is attempting to delete/unselect the given user/address
    const userIsCurrentlySelected = selectedUsers[item.userId];
    const isLightningAddressSelected = selectedAddresses.filter((addr) => addr.address === item.address).length > 0;
    const userIsAttemptingToUnselectItem = isLightningAddressSelected || userIsCurrentlySelected;

    if (
      Number(numSelectedPeers) + Number(numSelectedLNAddress) === NUM_ALLOWED_PEER_PAYMENT_RECIPIENTS &&
      !userIsAttemptingToUnselectItem
    ) {
      return alert({
        title: 'Maximum Selected Recipients',
        description: `You can only pay/request to ${NUM_ALLOWED_PEER_PAYMENT_RECIPIENTS} other recipients at once.`,
      });
    }

    // Handling peer user objects
    if (item.userId) {
      //  If user is already in selected state, unselect
      if (userIsCurrentlySelected) {
        // @ts-ignore
        tagInput.deleteTag(item.username);
      } else {
        // If user is not selected, select it
        // @ts-ignore
        tagInput.addTag(item.username);
      }

      setPeerPaymentSelectedUser(item);
    }

    // Handling Lightning Address objects
    if (item.address) {
      // If LNAddress is already selected, unselect
      if (isLightningAddressSelected) {
        // @ts-ignore
        tagInput.deleteTag(item.address);
        removeSelectedLightningAddress(item);
      } else {
        // If LNAddress is not selected, select it
        // @ts-ignore
        tagInput.addTag(item.address);
        selectLightningAddress(item);
      }
    }
  };
  const handleChooseUsers = () => goBack();
  const handleChangeTags = (tagsRemained: Array<string>, tagRemoved: string) => {
    // call this if a tag was removed
    if (tagRemoved) {
      // If the tag that was just removed is a Lightning Address
      if (tagRemoved.includes('@')) {
        const removedLNAddress = selectedAddresses.filter((lnAddress) => lnAddress.address === tagRemoved)[0];
        handleItemPress(removedLNAddress);
      } else {
        // Otherwise handle it like a peer payment user
        const removedUser = Object.values(selectedUsers).filter((u: UserType) => u.username === tagRemoved)[0];
        handleItemPress(removedUser);
      }
    }
  };
  const renderQuickActions = () => {
    const hasAtLeastOneSelectedUser = selectedAddresses.length > 0 || Object.keys(selectedUsers).length > 0;
    return (
      <BottomActions
        isFixed
        isVertical
        isTransparentBackground
        buttonOneLabel="Choose Users"
        buttonOneType={PRIMARY_BUTTON}
        buttonOneIcon={ICONS.CHECK_CIRCLE}
        buttonOneOnPress={handleChooseUsers}
        buttonOneIsDisabled={!hasAtLeastOneSelectedUser}
        buttonOneTestID={CHOOSE_USERS_BTN}
        buttonOneAccessibilityLabel={CHOOSE_USERS_BTN}
      />
    );
  };
  const renderItems = () => {
    const isSearchedUsers = searchUsers && searchUsers.length > 0;
    let users = isSearchedUsers ? searchUsers : recentUsers;
    users = users.filter((user) => !HIDDEN_USERS.includes(user.username));
    const lightningAddressSectionHeader = <SectionTitle label="Lightning Address" />;
    const zbdPeersSectionHeader = <SectionTitle noCapitalize label="ZBD Gamertags" />;
    const hasAtLeastOnePeerSearchResult = Array.isArray(users) && users.length > 0;
    const hasLightningAddressSearchResult = lnAddressResult && Object.keys(lnAddressResult).length > 0;
    const hasSelectedLightningAddresses = selectedAddresses.length > 0;

    const isAddressCurrentlySelected = (addrStr: string) =>
      selectedAddresses.filter((addr) => addr.address === addrStr).length > 0;

    const isRequesting = title === REQUEST_TITLE;
    const hasLNAddressSearchResult = Object.keys(lnAddressResult).length > 0;
    const showLNAddressSearchResult = hasLNAddressSearchResult && !isAddressCurrentlySelected(lnAddressResult.address);
    return (
      <>
        {(hasLightningAddressSearchResult || hasSelectedLightningAddresses) && !isRequesting && (
          <>
            {lightningAddressSectionHeader}
            {/* If its not currently selected, show the results */}
            {showLNAddressSearchResult && (
              <TagListItem
                key={lnAddressResult.address}
                name={lnAddressResult.domain} // image={item.image}
                username={lnAddressResult.address}
                onPress={() => handleItemPress(lnAddressResult)}
                selected={isAddressCurrentlySelected(lnAddressResult.address)}
                value={lnAddressResult}
              />
            )}
            {/* All other currently selected lightning addresses will appear here */}
            {selectedAddresses.length > 0 &&
              selectedAddresses.map((addr) => (
                <TagListItem
                  key={addr.address}
                  name={addr.domain} // image={item.image}
                  username={addr.address}
                  onPress={() => handleItemPress(addr)}
                  selected={isAddressCurrentlySelected(addr.address)}
                  value={addr}
                />
              ))}
          </>
        )}
        <>
          {hasAtLeastOnePeerSearchResult && (
            <>
              {zbdPeersSectionHeader}
              {users.map((item) => (
                <TagListItem
                  key={item.id}
                  accessibilityLabel={`recipient-item-${item.username}`}
                  testID={`recipient-item-${item.username}`}
                  name={'zbd.gg'}
                  image={item.image}
                  username={item.username}
                  onPress={handleItemPress}
                  selected={!!selectedUsers[item.id]}
                  value={{
                    id: item.id,
                    name: item.name,
                    image: item.image,
                    userId: item.id,
                    username: item.username,
                    userWalletId: item.userWalletId,
                  }}
                />
              ))}
            </>
          )}
        </>
      </>
    );
  };

  const hasNoSelectedPeers = Object.keys(selectedUsers).length === 0;
  const hasNoSelectedLNAddress = selectedAddresses.length === 0;
  const hasNoSelectedUsers = hasNoSelectedPeers && hasNoSelectedLNAddress;
  const isRequesting = title === REQUEST_TITLE;
  const requestingPlaceholder = 'Search gamertags';
  const payingPlaceholder = 'Search gamertag or lightning address';
  // eslint-disable-next-line no-nested-ternary
  const placeholder = hasNoSelectedUsers ? (isRequesting ? requestingPlaceholder : payingPlaceholder) : 'Search';
  const initialSelectedPeers = Object.values(selectedUsers).map((user: UserType) => user.username);
  const initialLNAddress = selectedAddresses.map((item) => item.address);
  const initialTags = [...initialSelectedPeers, ...initialLNAddress];
  const isLoadingInput = isFetchingPeers || isFetchingLightningAddress;
  return (
    <ScreenWrapperContainer
      testID={PEER_PAYMENT_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.createInvoiceBackground,
        },
      ]}
    >
      <TopPadding />
      <NavBarContainer title="Search" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
      <View
        style={[
          styles.top,
          {
            backgroundColor: theme.colors.listItemBorder,
            borderBottomColor: theme.colors.createInvoiceBackground,
          },
        ]}
      >
        <TagInput
          initialTags={initialTags}
          hasNoSelectedUsers={hasNoSelectedUsers}
          // @ts-ignore
          // eslint-disable-next-line no-return-assign
          ref={(elm) => (tagInput = elm)}
          onInputChange={handleInputChange}
          onLastTagChange={handleChangeTags}
          isLoading={isLoadingInput}
          loaderColor={theme.colors.textInputPlaceholder}
          inputTestID={RECIPIENT_INPUT}
          inputAccessibilityLabel={RECIPIENT_INPUT}
          textInputProps={{
            placeholder,
            placeholderTextColor: theme.colors.neutralText,
          }}
          deleteTagOnPress={false}
          createTagOnString={[]}
        />
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.createInvoiceBackground,
          },
        ]}
      >
        <View style={styles.bottom}>
          <View style={styles.details}>
            <View
              style={[
                styles.inputWrapper,
                {
                  borderBottomColor: theme.colors.textInputBorder,
                  backgroundColor: theme.colors.textInputBackground,
                },
              ]}
            >
              {renderItems()}
            </View>
          </View>
        </View>
      </ScrollView>
      {renderQuickActions()}
    </ScreenWrapperContainer>
  );
});
