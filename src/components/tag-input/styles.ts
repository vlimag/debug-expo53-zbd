import { StyleSheet } from 'react-native';
import { typo } from '../../theme';

export default StyleSheet.create({
  container: {
    flexWrap: 'wrap',
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  textInputContainer: {
    flex: 1,
    height: 40,
    minWidth: 100,
  },
  textInput: {
    flex: 1,
    margin: 0,
    padding: 0,
    fontWeight: '700',
    fontSize: typo.size.regular,
    letterSpacing: typo.letterSpacing.looser,
  },
  tag: {
    marginTop: 5,
    paddingTop: 6,
    marginRight: 5,
    borderRadius: 4,
    paddingLeft: 12,
    paddingRight: 12,
    paddingBottom: 6,
    justifyContent: 'center',
  },
  tagLabel: {
    fontWeight: '700',
    fontSize: typo.size.small,
    letterSpacing: typo.letterSpacing.looser,
  },
  loaderWrapper: {
    position: 'absolute',
    right: 20,
  },
}) as any;
