import React, { memo, useEffect, useState } from 'react';
import styled from 'styled-components/native';

// Components
import { BoldLabel, PrimaryLabel } from './atoms/styled-atoms/styled';

// Services
import CacheService from '../services/cache';

interface OrderedTextSectionProps {
  titles: string[];
  descriptions?: string[];
  cacheKey: string;
}

const Container = styled.View`
  padding-horizontal: 24px;
`;

const OrderedTextSectionComponent = ({ titles, descriptions, cacheKey }: OrderedTextSectionProps) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  useEffect(() => {
    if (!titles || titles.length === 0) return;

    const updateIndex = async () => {
      try {
        const cachedIndex = await CacheService.getValue<number>(cacheKey);

        const nextIndex = cachedIndex !== null ? (cachedIndex + 1) % titles.length : 0;
        await CacheService.setValue(cacheKey, nextIndex);
        setCurrentIndex(nextIndex);
      } catch (error) {
        console.log('[OrderedTextSection] Error updating text section index:', error);
      }
    };

    updateIndex();
  }, [titles]);

  if (!titles || titles.length === 0) {
    return null;
  }

  return (
    <Container>
      <BoldLabel $fontSize={24}>{titles[currentIndex]}</BoldLabel>
      {descriptions && <PrimaryLabel $fontSize={16}>{descriptions[currentIndex % descriptions.length]}</PrimaryLabel>}
    </Container>
  );
};

export const OrderedTextSection = memo(OrderedTextSectionComponent);
