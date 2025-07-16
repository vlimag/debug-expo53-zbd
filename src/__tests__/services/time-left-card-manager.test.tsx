// Actions
import { ADD_CARD_ID } from '../../constants/actions';

// Store
import { store } from '../../store';

// Services
import TimeLeftCardManager from '../../services/time-left-card-manager';

jest.mock('../../store', () => ({
  store: {
    dispatch: jest.fn(),
  },
}));

describe('TimeLeftCardManager', () => {
  let timeLeftCardManager: TimeLeftCardManager;

  beforeEach(() => {
    jest.useFakeTimers();
    timeLeftCardManager = new TimeLeftCardManager();
    (store.dispatch as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('addId should add card to the list and start rendering if not running', () => {
    const renderCardsSpy = jest.spyOn(timeLeftCardManager, 'renderCards');

    timeLeftCardManager.addId(1, 100);

    expect(renderCardsSpy).toHaveBeenCalledTimes(1);
  });

  test('addId should not start rendering if already running', () => {
    const renderCardsSpy = jest.spyOn(timeLeftCardManager, 'renderCards');

    timeLeftCardManager.addId(1, 100);
    timeLeftCardManager.addId(2, 200);

    expect(renderCardsSpy).toHaveBeenCalledTimes(1);
  });

  test('renderCards should dispatch actions for cards in order of pageYoffset', () => {
    timeLeftCardManager.addId(1, 100);
    timeLeftCardManager.addId(2, 50);
    timeLeftCardManager.addId(3, 200);

    jest.advanceTimersByTime(500);

    expect(store.dispatch).toHaveBeenNthCalledWith(1, {
      type: ADD_CARD_ID,
      payload: { id: 2 },
    });

    jest.advanceTimersByTime(200);

    expect(store.dispatch).toHaveBeenNthCalledWith(2, {
      type: ADD_CARD_ID,
      payload: { id: 1 },
    });

    jest.advanceTimersByTime(200);

    expect(store.dispatch).toHaveBeenNthCalledWith(3, {
      type: ADD_CARD_ID,
      payload: { id: 3 },
    });
  });
});
