import { effect, inject, Injectable, signal } from '@angular/core';
import { ICartItem } from '../model/interface/cartitem';
import { Router } from '@angular/router';

interface StorageShape { // for cart persistance on refresh
  timestamp: number;
  items: ICartItem[];
}

const EXPIRATION_MS = 15 * 60 * 1000;

@Injectable({
  providedIn: 'root'
})
export class CartService {
  readonly items = signal<ICartItem[]>(this.load().items);

  private router = inject(Router);

  private load(): StorageShape {
    // load items from local storage
    try {
      const raw = localStorage.getItem('myCinemaCart');
      if (!raw) throw 0;
      const { timestamp, items } = JSON.parse(raw) as StorageShape;
      // expire
      if (Date.now() - timestamp > EXPIRATION_MS) {
        localStorage.removeItem('myCinemaCart');
        return { timestamp: Date.now(), items: [] };
      }
      return { timestamp, items };
    } catch {
      return { timestamp: Date.now(), items: [] };
    }
  }

  removeSeat(reservationId: number, seat: number) {
    this.items.update(list =>
      list
        .map(ci => {
          if (ci.reservationId !== reservationId) return ci;
          const filtered = ci.seats.filter(s => s !== seat);
          return { ...ci, seats: filtered };
        })
        .filter(ci => ci.seats.length > 0)
    );
  }

  add(item: ICartItem) {
    this.items.update(list => [...list, item]);
  }

  clear() {
    this.items.set([]);
    localStorage.removeItem('myCinemaCart');
  }

  goToCart() {
    this.router.navigate(['/cart']);
  }

  constructor() {
    effect(() => { // store current cart items in the local storage
      const payload: StorageShape = {
        timestamp: Date.now(),
        items: this.items()
      };
      localStorage.setItem('myCinemaCart', JSON.stringify(payload));
    })
  }
}
