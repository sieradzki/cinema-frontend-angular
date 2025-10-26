import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CartService } from './cart.service';
import { RouterLink, ɵEmptyOutletComponent } from "@angular/router";
import { environment } from '../environments/environment';
import { ReservationService } from '../reservations/reservation.service';
import { ICartItem } from '../model/interface/cartitem';

@Component({
  selector: 'cinema-cart',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, DatePipe],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  apiBaseUrl = environment.apiBaseUrl;

  private cart = inject(CartService);
  private reservationService = inject(ReservationService);

  cartItems = this.cart.items;

  onRemoveSeat(item: ICartItem, seat: number) {
    this.reservationService.cancelSeat(item.reservationId, seat).subscribe({
      next: () => {
        this.cart.removeSeat(item.reservationId, seat);
        if (!this.cart.items().some(ci => ci.reservationId === item.reservationId)) {
          // removed all seats from current reservation
          this.reservationService.cancelReservation(item.reservationId).subscribe();
        }
      },
      error: err => console.error('Cancel seat failed', err)
    });
  }

  getCartTotal() {
    var sum = 0;
    this.cart.items().forEach(ci => 
      sum += ci.screening.price * ci.seats.length
    );
    return sum;
  }

  onClearAll() {
    // cancel all reservations
    this.cart.items().forEach(ci =>
      this.reservationService.cancelReservation(ci.reservationId).subscribe()
    );
    this.cart.clear();
  }
}
