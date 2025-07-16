import React, { useRef, useEffect, useCallback } from 'react';
import { Animated, TouchableWithoutFeedback, TouchableOpacity, ScrollView, ViewStyle } from 'react-native';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';

// Components
import { Icon } from '../icon';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { vars } from '../../theme';
import { ICONS } from '../../constants/icons';

const OverlayTouchable = styled(TouchableWithoutFeedback)``;

const FullScreenOverlay = styled.View`
  position: absolute;
  top: -1000px;
  left: -1000px;
  right: -1000px;
  bottom: -1000px;
  z-index: 4000;
`;

const MenuContainer = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  z-index: 200000;
`;

const AnimatedContainer = styled(Animated.View)`
  overflow: hidden;
  border-radius: ${vars.borderRadius}px;
  border: 1px solid ${({ theme }) => theme.colors.textPrimary};
`;

const StyledView = styled.View`
  overflow: hidden;
  height: 100%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background-color: ${({ theme }) => theme.colors.background8};
`;

const BlurInnerContainer = styled.View``;

const CollapsedSearchRow = styled(Animated.View)`
  padding-top: 4px;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
`;

const CollapsedSearchContent = styled.View`
  padding: 4px 8px;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
`;

const CollapsedSearchText = styled(PrimaryLabel)`
  font-size: 16px;
  font-weight: 500;
  margin: 0 8px;
  opacity: 1;
  flex: 1;
`;

const StyledScrollView = styled(ScrollView).attrs({
  bounces: true,
  alwaysBounceVertical: true,
  showsVerticalScrollIndicator: false,
})`
  min-height: 100%;
`;

const MenuItemsContainer = styled.View`
  min-height: 100%;
`;

const MenuItemTouchable = styled.TouchableOpacity<{ highlight?: boolean }>`
  padding: 8px;
  flex-direction: row;
  align-items: center;
  border-radius: 9999px;
  margin: 0 8px 8px 8px;
`;

const MenuItemLabel = styled(PrimaryLabel)<{ highlight?: boolean }>`
  font-size: 16px;
  color: ${({ theme, highlight }) => (highlight ? theme.colors.brandThemeColor : theme.colors.textPrimary)};
`;

type ExpandableMenuProps = {
  containerStyle?: ViewStyle;
  rightIconStyle?: ViewStyle;
  onToggle: () => void;
  showSelectedOption?: boolean;
  showLeftIcon?: boolean;
  showRightIcon?: boolean;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  menuDimensions?: {
    startWidth?: number;
    startHeight?: number;
    endWidth?: number;
    endHeight?: number;
  };
  leftIconName?: string;
  rightIconName?: string;
  leftIconType?: string;
  rightIconType?: string;
  selectItem?: (item: string) => void;
  selectedOption?: string;
  menuItems: string[];
};

export const ExpandableMenu = ({
  onToggle,
  containerStyle = {},
  rightIconStyle = {},
  showSelectedOption = false,
  showLeftIcon = false,
  showRightIcon = false,
  menuDimensions = {},
  selectItem,
  selectedOption,
  menuItems = [],
  leftIconName = ICONS.SEARCH,
  rightIconName = ICONS.SEARCH,
  leftIconType,
  rightIconType,
  setIsOpen,
  isOpen,
}: ExpandableMenuProps) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const { startWidth, startHeight, endWidth, endHeight } = menuDimensions;
  const theme = useTheme();

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: isOpen ? 1 : 0,
      tension: 50,
      friction: 9,
      useNativeDriver: false,
    }).start();
  }, [isOpen, animatedValue]);

  const height = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [startHeight || 40, endHeight || 330],
  });

  const width = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [startWidth || 140, endWidth || 250],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const onToggleAux = useCallback(() => {
    setIsOpen(!isOpen);
    onToggle?.();
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <OverlayTouchable onPress={onToggleAux}>
          <FullScreenOverlay />
        </OverlayTouchable>
      )}

      <MenuContainer style={containerStyle}>
        <AnimatedContainer style={{ height, width }}>
          <StyledView>
            <TouchableWithoutFeedback
              onPress={(e) => {
                e.stopPropagation();
              }}
            >
              <BlurInnerContainer>
                {/* (visible only when isOpen = false) */}
                <TouchableOpacity onPress={onToggleAux}>
                  <CollapsedSearchRow
                    style={{
                      opacity: animatedValue.interpolate({
                        inputRange: [0, 0],
                        outputRange: [1, 0],
                      }),
                      height: animatedValue.interpolate({
                        inputRange: [0, 0],
                        outputRange: [36, 0],
                      }),
                    }}
                  >
                    <CollapsedSearchContent>
                      {showLeftIcon && (
                        <Icon name={leftIconName} type={leftIconType} size={20} color={theme.colors.textPrimary} />
                      )}
                      {showSelectedOption && <CollapsedSearchText>{selectedOption}</CollapsedSearchText>}
                      {showRightIcon && (
                        <Icon
                          name={rightIconName}
                          type={rightIconType}
                          style={rightIconStyle}
                          size={20}
                          color={theme.colors.textPrimary}
                        />
                      )}
                    </CollapsedSearchContent>
                  </CollapsedSearchRow>
                </TouchableOpacity>

                {/* Expanded header (visible only when isOpen = true) */}
                <Animated.View style={{ opacity }}>
                  <StyledScrollView scrollEnabled>
                    <MenuItemsContainer>
                      {menuItems.map((item, index) => (
                        <MenuItemTouchable
                          onPress={() => selectItem(item)}
                          key={index}
                          highlight={item === selectedOption}
                        >
                          <MenuItemLabel highlight={item === selectedOption}>{item}</MenuItemLabel>
                        </MenuItemTouchable>
                      ))}
                    </MenuItemsContainer>
                  </StyledScrollView>
                </Animated.View>
              </BlurInnerContainer>
            </TouchableWithoutFeedback>
          </StyledView>
        </AnimatedContainer>
      </MenuContainer>
    </>
  );
};
