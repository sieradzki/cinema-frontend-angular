import { Component, inject, OnInit } from '@angular/core';
import { ReservationService } from '../../reservations/reservation.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { IReservation } from '../../model/interface/reservation';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'cinema-user-reservations',
  standalone: true,
  imports: [NgIf, NgFor],
  templateUrl: './user-reservations.component.html',
  styleUrl: './user-reservations.component.css'
})
export class UserReservationsComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  private userId = this.auth.userId();

  reservations: IReservation[] = [];
  errorMessage: string | undefined;

  ngOnInit(): void {
    if (!this.userId) {
      this.errorMessage = 'User is not logged in.';
      return;
    }

    this.loadUserReservations();
  }

  loadUserReservations() {
    this.reservationService.getUserReservations(this.userId).subscribe({
      next: (res) => {
        this.reservations = res;
        this.errorMessage = '';
      },
      error: (err) => {
        this.errorMessage = 'Failed to load reservations.';
        console.error(err);
      }
    });
  }

  cancelReservation(reservationId: number) {
    // maybe?
    this.reservationService.cancelReservation(reservationId).subscribe({
      next: () => {
        this.reservations = this.reservations.map(r =>
          r.id === reservationId ? { ...r, status: 2 } : r
        );
      },
      error: (err) => {
        this.errorMessage = 'Failed to cancel reservation.';
        console.error(err);
      }
    });
  }

  getReservationStatus(status: number) {
    switch (status) {
      case 0:
        return 'Reserved';
      case 1:
        return 'Paid';
      case 2:
        return 'Cancelled';
      default:
        return '';
    }
  }

}
