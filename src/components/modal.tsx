/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { ReactNode } from 'react';
import { ActivityIndicator, Modal as ReacNativeModal, TouchableWithoutFeedback } from 'react-native';
import styled, { css, useTheme } from 'styled-components/native';

// Components
import { Button } from './atoms/button';
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Constants
import { PRIMARY_BUTTON } from '../constants/buttons';
import { spacing, typo } from '../theme';

const LoaderContainer = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: center;
  align-items: center;
`;

const ModalCenteredView = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 0px 20px 0px 20px;
`;

const ModalView = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 20px;
  align-items: center;
  width: 100%;
  padding: 27px;
`;

const ModalTitleText = styled(PrimaryLabel)<{ $maxWidthTitle: number }>`
  font-size: 22px;
  font-family: ${typo.main.bold};
  text-align: center;
  margin-bottom: ${spacing.base}px;
  line-height: 26px;

  ${({ $maxWidthTitle }) => css`
    max-width: ${$maxWidthTitle}px;
  `}
`;

export const ModalDescription = styled(PrimaryLabel)<{ $maxWidth?: number }>`
  margin-bottom: ${spacing.base * 3}px;
  text-align: center;
  font-size: ${typo.size.middle}px;
  line-height: 22px;

  ${({ $maxWidth }) => css`
    max-width: ${$maxWidth}px;
  `}
`;

export const ModalDescriptionBold = styled(ModalDescription)`
  font-family: ${typo.main.whyteBold};
`;

const ModalButtonContainer = styled.View`
  width: 100%;
`;

export const ModalSubCtaTitle = styled(PrimaryLabel)`
  margin-top: 20px;
  font-size: ${typo.size.middle}px;
  text-align: center;
`;

export const ModalSubCtaAction = styled(ModalSubCtaTitle)`
  margin-top: 14px;
  font-family: ${typo.main.whyteBold};
`;

export const Modal = ({
  onClose,
  visible,
  contentBelowButton = null,
  topImage = null,
  title,
  description,
  maxWidthTitle,
  isLoading,
  ctaLabel = 'Close',
  descriptionMaxWidth,
  onButtonPress,
}: {
  onClose?: () => void;
  visible: boolean;
  contentBelowButton?: ReactNode;
  topImage?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  maxWidthTitle?: number;
  isLoading?: boolean;
  ctaLabel?: string;
  descriptionMaxWidth?: number;
  onButtonPress?: () => void;
}) => {
  const theme = useTheme();

  return (
    <ReacNativeModal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      {isLoading ? (
        <LoaderContainer>
          <ActivityIndicator size={50} color={theme.colors.magicBlue} />
        </LoaderContainer>
      ) : (
        <TouchableWithoutFeedback>
          <ModalCenteredView>
            <ModalView>
              {topImage}
              <ModalTitleText $maxWidthTitle={maxWidthTitle}>{title}</ModalTitleText>
              <ModalDescription $maxWidth={descriptionMaxWidth}>{description}</ModalDescription>
              <ModalButtonContainer>
                <Button type={PRIMARY_BUTTON} onPress={onButtonPress ?? onClose} label={ctaLabel} />
              </ModalButtonContainer>
              {contentBelowButton}
            </ModalView>
          </ModalCenteredView>
        </TouchableWithoutFeedback>
      )}
    </ReacNativeModal>
  );
};
