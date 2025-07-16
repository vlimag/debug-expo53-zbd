import React, { PureComponent } from 'react';
// Todo - Remove PropTypes
// eslint-disable-next-line import/no-extraneous-dependencies
import { View, ActivityIndicator } from 'react-native';
import { Tag } from './tag';
import { Input } from './input';
import styles from './styles';

type Props = {
  onLastTagChange: (...args: Array<any>) => any;
  onInputChange: (...args: Array<any>) => any;
  onTagPress?: (...args: Array<any>) => any;
  hasNoSelectedUsers: boolean;
  initialTags: string[];
  initialText?: string;
  onChangeTags?: (...args: Array<any>) => any;
  createTagOnString: string[];
  containerStyle?: Record<string, any>;
  style?: Record<string, any>;
  readonly?: boolean;
  maxNumberOfTags?: number;
  textInputProps?: Record<string, any>;
  tagContainerStyle?: Record<string, any>;
  tagTextStyle?: Record<string, any>;
  deleteTagOnPress?: string[] | boolean;
  renderTag?: (...args: Array<any>) => any;
  isLoading?: boolean;
  loaderColor: string;
  createTagOnReturn?: boolean;
  inputTestID?: string;
  inputAccessibilityLabel?: string;
};

type State = {
  tags: string[];
  text: string;
};

class Tags extends PureComponent<Props, State> {
  constructor(props) {
    super(props);
    this.state = {
      tags: props.initialTags,
      text: props.initialText,
    };
  }

  componentDidMount() {}

  showLastTag = () => {
    const { onLastTagChange } = this.props;
    const tagToBeRemoved = this.state.tags[this.state.tags.length - 1];
    this.setState(
      (state) => ({
        tags: state.tags.slice(0, -1),
        text: (state.tags.slice(-1)[0] || '') as string,
      }),
      () => onLastTagChange && onLastTagChange(this.state.tags, tagToBeRemoved)
    );
  };
  addTag = (text) => {
    const { onChangeTags } = this.props;
    this.setState(
      (state) => ({
        tags: [...state.tags, text.trim()],
        text: '',
      }),
      () => onChangeTags && onChangeTags(this.state.tags)
    );
  };
  onChangeText = (text) => {
    const { onInputChange } = this.props;

    if (text.length === 0) {
      this.showLastTag();
    } else if (
      text.length > 1 &&
      this.props.createTagOnString.includes(text.slice(-1)) &&
      !text.match(new RegExp(`^[${this.props.createTagOnString.join('')}]+$`, 'g')) &&
      !(this.state.tags.indexOf(text.slice(0, -1).trim()) > -1)
    ) {
      this.addTag(text.slice(0, -1));
    } else {
      this.setState({
        text,
      });
    }

    if (onInputChange && text.length > 0) {
      onInputChange(text.trim());
    }
  };
  onSubmitEditing = () => {
    if (!this.props.createTagOnReturn) {
      return;
    }

    this.addTag(this.state.text);
  };
  deleteTag = (tag) => {
    this.setState((prevState) => {
      const newTags = prevState.tags.filter((t) => t !== tag);
      return { ...prevState, tags: newTags };
    });
  };
  handleKeyPress = (e, value) => {
    const event = e.nativeEvent.key;

    if (event === 'Backspace' && value === '') {
      this.showLastTag();
    }
  };

  render() {
    const {
      containerStyle,
      style,
      readonly,
      maxNumberOfTags,
      tagContainerStyle,
      tagTextStyle,
      deleteTagOnPress,
      onTagPress,
      renderTag,
      hasNoSelectedUsers,
      isLoading,
      loaderColor,
      inputTestID,
      inputAccessibilityLabel,
    } = this.props;
    return (
      <View style={[styles.container, containerStyle, style]}>
        {this.state.tags.map((tag, index) => {
          const tagProps = {
            tag,
            index,
            deleteTagOnPress,
            onPress: (event) => {
              event.persist();

              if (deleteTagOnPress && !readonly) {
                this.setState(
                  (state) => ({
                    tags: [...state.tags.slice(0, index), ...state.tags.slice(index + 1)],
                  }),
                  () => {
                    this.props.onChangeTags && this.props.onChangeTags(this.state.tags);
                    onTagPress && onTagPress(index, tag, event, true);
                  }
                );
              } else {
                onTagPress && onTagPress(index, tag, event, false);
              }
            },
            tagContainerStyle,
            tagTextStyle,
          };
          return renderTag(tagProps);
        })}

        {!readonly && maxNumberOfTags > this.state.tags.length && (
          <Input
            value={this.state.text}
            onChangeText={this.onChangeText}
            onSubmitEditing={this.onSubmitEditing}
            hasNoSelectedUsers={hasNoSelectedUsers}
            onKeyPress={this.handleKeyPress}
            {...this.props}
            testID={inputTestID}
            accessibilityLabel={inputAccessibilityLabel}
          />
        )}
        {isLoading && (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size={26} color={loaderColor} />
          </View>
        )}
      </View>
    );
  }
}

// @ts-ignore
Tags.defaultProps = {
  initialTags: [],
  isLoading: false,
  loaderColor: '#fff',
  initialText: '',
  createTagOnString: [',', ' '],
  createTagOnReturn: false,
  readonly: false,
  deleteTagOnPress: true,
  maxNumberOfTags: Number.POSITIVE_INFINITY,
  renderTag: ({ tag, index, ...rest }) => <Tag key={`${tag}-${index}`} label={tag} {...rest} />,
};

export { Tags };

export default Tags;
