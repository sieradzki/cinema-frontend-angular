import { Component, inject } from '@angular/core';
import { CartService } from '../cart.service';
import { ReservationService } from '../../reservations/reservation.service';
import { Router } from '@angular/router';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { environment } from '../../environments/environment';

@Component({
  selector: 'cinema-checkout',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent {
  private cart = inject(CartService);
  private reservationService = inject(ReservationService);
  private router = inject(Router);

  apiBaseUrl = environment.apiBaseUrl;
  cartItems = this.cart.items();
  isProcessing  = false;
  errorMsg = '';

  onPay() {
    if (!this.cartItems.length) return;

    this.isProcessing = true;
    Promise.all( // depracted? maybe not
      this.cartItems.map(ci =>
        this.reservationService.payReservation(ci.reservationId)
      )
    )
    .then(() => {
      this.cart.clear();
      this.router.navigate(['/checkout','success']);
    })
    .catch(err => {
      console.error('Payment failed', err);
      this.errorMsg = 'Payment failed, :please: try again.';
    })
    .finally(() => {
      this.isProcessing = false;
    });
  }


}