import React, { useState, useEffect } from 'react';
import styled from 'styled-components/native';
import { Button } from './atoms/button';
import { TRANSPARENT_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { Icon } from './icon';
import { AnimatedTouchable } from './animated-touchable';

// Hooks
import { useScreen } from '../hooks/useScreen';

export const RedirectionScreenBox = styled.View<{ $screenHeight: number }>`
  height: ${({ $screenHeight }) => $screenHeight}px;
  margin-top: -${({ $screenHeight }) => $screenHeight}px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: #151726;
  opacity: 0.95;
`;

export const RedirectionIconCircle = styled.View`
  width: 60px;
  height: 60px;
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
  background-color: #8163dd;
  border-radius: 30px;
`;

export const RedirectionTitle = styled.Text`
  font-family: 'ABC Whyte';
  font-weight: 700;
  font-size: 20px;
  line-height: 29px;
  margin-bottom: 8px;
  text-align: center;
  color: #fff;
`;

export const RedirectionMessage = styled.Text`
  font-family: 'ABC Whyte';
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  margin-bottom: 48px;
  color: #fff;
`;

export const RedirectionCancelButton = styled(Button)`
  border: 1px solid #f6f6ff;
  border-radius: 4px;
  background-color: transparent;
  padding: 16px;
  width: 100%;
  color: #fff;
`;

export type RedirectionScreenProps = {
  title: string;
  startedAt: number;
  onGoToLink: (...args: Array<any>) => any;
  onCancel: (...args: Array<any>) => any;
  onTimeout: (...args: Array<any>) => any;
};

const calcDelta = (startedAt) => Math.max(3 - Math.floor((Date.now() - startedAt) / 1000), -1);

export function RedirectionScreen({ title, startedAt, onGoToLink, onCancel, onTimeout }: RedirectionScreenProps) {
  const { screenHeight } = useScreen();
  const [remainingSeconds, setRemainingSeconds] = useState(calcDelta(startedAt));

  useEffect(() => {
    const interval = setInterval(() => {
      const nextRemainingSeconds = calcDelta(startedAt);
      setRemainingSeconds(Math.max(nextRemainingSeconds, 0));

      if (nextRemainingSeconds === -1) {
        return onTimeout();
      }
    }, 500);
    return () => clearInterval(interval);
  }, [startedAt]);
  return (
    <RedirectionScreenBox $screenHeight={screenHeight}>
      <AnimatedTouchable onPress={onGoToLink}>
        <RedirectionIconCircle>
          <Icon name={ICONS.EXTERNAL_LINK} size={22} color="#fff" />
        </RedirectionIconCircle>
      </AnimatedTouchable>

      <RedirectionTitle>Leaving the ZBD App</RedirectionTitle>

      <RedirectionMessage>
        You will be redirected to {'\n'}
        {title} in {remainingSeconds}...
      </RedirectionMessage>

      <RedirectionCancelButton type={TRANSPARENT_BUTTON} label="Cancel" onPress={onCancel} />
    </RedirectionScreenBox>
  );
}
