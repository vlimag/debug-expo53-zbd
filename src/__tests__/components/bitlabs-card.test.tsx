import React from 'react';
import { renderWithProviders } from '../../../.jest/store';

// Utils
import { EarnCard } from '../../components/earn/earn-card';
import { OfferwallType } from '../../types/earn/common';

// Hooks
import * as UseBitlabs from '../../hooks/useBitlabs';

// Providers
import { TapResearchProvider } from '../../providers/tap-research-provider';

jest.setTimeout(30000);

jest.spyOn(UseBitlabs, 'useBitlabs').mockImplementation(() => ({
  loading: false,
  offers: null,
  surveys: [
    {
      category: {
        icon_name: 'shapes',
        icon_url: 'https://static.bitlabs.ai/categories/other.svg',
        name: 'Other',
        name_internal: 'Other',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=89818336-0000-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '1',
      id: '89818336-0000-0000-0000-000000000000',
      language: 'en',
      loi: 5,
      rating: 5,
      tags: ['demo-survey-complete'],
      type: 'survey',
      value: '375',
    },
    {
      category: {
        icon_name: 'shapes',
        icon_url: 'https://static.bitlabs.ai/categories/other.svg',
        name: 'Other',
        name_internal: 'Other',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=64980865-0001-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '0',
      id: '64980865-0001-0000-0000-000000000000',
      language: 'en',
      loi: 11,
      rating: 5,
      tags: ['demo-survey-screenout-rewarded'],
      type: 'survey',
      value: '0',
    },
    {
      category: {
        icon_name: 'island-tropical',
        icon_url: 'https://static.bitlabs.ai/categories/lifestyles.svg',
        name: 'Lifestyle',
        name_internal: 'Lifestyles',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=37857009-0002-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '0',
      id: '37857009-0002-0000-0000-000000000000',
      language: 'en',
      loi: 8,
      rating: 5,
      tags: ['demo-survey-screenout-unrewarded'],
      type: 'survey',
      value: '0',
    },
    {
      category: {
        icon_name: 'island-tropical',
        icon_url: 'https://static.bitlabs.ai/categories/lifestyles.svg',
        name: 'Lifestyle',
        name_internal: 'Lifestyles',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=72024650-0003-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '-1',
      id: '72024650-0003-0000-0000-000000000000',
      language: 'en',
      loi: 12,
      rating: 5,
      tags: ['demo-survey-reconciliation'],
      type: 'survey',
      value: '-375',
    },
    {
      category: {
        icon_name: 'island-tropical',
        icon_url: 'https://static.bitlabs.ai/categories/lifestyles.svg',
        name: 'Lifestyle',
        name_internal: 'Lifestyles',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=44938002-0004-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '5',
      id: '44938002-0004-0000-0000-000000000000',
      language: 'en',
      loi: 14,
      rating: 5,
      tags: ['demo-start-bonus'],
      type: 'survey',
      value: '1875',
    },
    {
      category: {
        icon_name: 'shopping-bag',
        icon_url: 'https://static.bitlabs.ai/categories/shopping.svg',
        name: 'Shopping',
        name_internal: 'Shopping',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=09356344-0005-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '2',
      id: '09356344-0005-0000-0000-000000000000',
      language: 'en',
      loi: 20,
      rating: 5,
      tags: ['demo-offer-complete'],
      type: 'survey',
      value: '750',
    },
    {
      category: {
        icon_name: 'shopping-bag',
        icon_url: 'https://static.bitlabs.ai/categories/shopping.svg',
        name: 'Shopping',
        name_internal: 'Shopping',
      },
      click_url:
        'https://api.bitlabs.ai/v2/client/clicks?i=96386065-0006-0000-0000-000000000000&s=00000000-0000-0000-0000-000000000000&demo=app%3D6238%26user%3D323735793',
      country: 'US',
      cpi: '-2',
      id: '96386065-0006-0000-0000-000000000000',
      language: 'en',
      loi: 15,
      rating: 5,
      tags: ['demo-offer-reconciliation'],
      type: 'survey',
      value: '-750',
    },
  ],
}));

describe('Bitlabs Earn Card', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <EarnCard type={OfferwallType.bitlabs} index={0} isFirstCard={false} />
      </TapResearchProvider>
    );
    expect(getByText('Take surveys and earn\nsats for your thoughts.')).toBeDefined();
  });
});
