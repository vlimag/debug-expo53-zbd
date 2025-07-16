import { ADD_CARD_ID } from '../constants/actions';
import { store } from '../store';

const TIME_TO_WAIT_BETWEEN_ANIMATING_CARDS = 200;

export default class TimeLeftCardManager {
  // store IDs of cards
  #ids: Array<{ id: number; pageYoffset: number }> = [];

  // flag to know whether we're running a loop already
  #running: boolean = false;

  // keep reference of time of when we showed the last card
  #lastDisplayedCardTime: number = Date.now();

  renderCards() {
    this.#running = true;
    // give it 100 miliseconds for components to mount
    setTimeout(() => {
      // sort by highest page Y offset to attempt to animate them top to bottom
      const card = this.#ids.sort((a, b) => a.pageYoffset - b.pageYoffset)[0];
      if (card) {
        const diff = Date.now() - this.#lastDisplayedCardTime;

        if (diff >= TIME_TO_WAIT_BETWEEN_ANIMATING_CARDS) {
          // set last dispatched time
          this.#lastDisplayedCardTime = Date.now();
          // dispatch can animate
          store.dispatch({
            type: ADD_CARD_ID,
            payload: { id: card.id },
          });
          // remove from array
          this.#ids.shift();
          if (this.#ids.length) {
            this.renderCards();
            return;
          }
        } else {
          setTimeout(() => this.renderCards(), TIME_TO_WAIT_BETWEEN_ANIMATING_CARDS - diff);
          return;
        }
      }
      this.#running = false;
    }, 100);
  }

  addId(id: number, pageYoffset: number) {
    this.#ids.push({ id, pageYoffset });
    if (!this.#running) this.renderCards();
  }
}

export const timeLeftCardManager = new TimeLeftCardManager();
