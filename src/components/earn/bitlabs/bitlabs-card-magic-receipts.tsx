import React from 'react';

// Types
import { WrapperRenderProp } from '../../../types/earn';

// Components
import { BitlabsCard } from './bitlabs-card';

type Props = {
  renderProp?: WrapperRenderProp;
};

export const BitlabsCardMagicReceipts = ({ renderProp }: Props) => {
  return <BitlabsCard renderProp={renderProp} magicReceipts />;
};
