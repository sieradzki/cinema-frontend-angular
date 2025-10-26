import { Component, inject, OnInit } from '@angular/core';
import { environment } from '../../environments/environment';
import { ScreeningService } from '../../repertoire/screening.service';
import { ActivatedRoute } from '@angular/router';
import { ReservationService } from '../reservation.service';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { MovieService } from '../../movies/movie.service';

@Component({
  selector: 'cinema-list',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css'
})
export class ListComponent implements OnInit {
  apiBaseUrl = environment.apiBaseUrl;

  private route = inject(ActivatedRoute);
  private screeningService = inject(ScreeningService);
  private reservationService = inject(ReservationService);
  private movieService = inject(MovieService);

  screening = this.screeningService.screening;
  errorMessage = this.screeningService.screeningError;

  movie = this.movieService.movie;
  movieErrorMessage = this.movieService.movieError;

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(queryParams => {
      const screeningId = Number(queryParams.get('screeningId'));
      const movieId = Number(queryParams.get('movieId'));

      if (screeningId && movieId) {
        this.movieService.movieSelected(movieId);
        this.screeningService.screeningSelected(screeningId);

        // tf -.-
        if (!this.screeningService.screenings()?.length) {
          const s = new Date();
          s.setHours(0, 0, 0, 0);
          const e = new Date(s);
          e.setDate(s.getDate() + 6);
          this.screeningService.fetchRange(s.toISOString(), e.toISOString());
        }

      } else {
        console.error('No valid query params');
      }
    });
  }

  cancelReservation(reservationId: number) {
    this.reservationService.cancelReservation(reservationId).subscribe();
    location.reload();
  }

  getReservationStatus(status: number) {
    switch (status) {
      case 0: {
        return 'Reserved';
      }
      case 1: {
        return 'Paid';
      }
      case 2: {
        return 'Cancelled';
      }
      default: {
        return '';
      }
    }
  }

}
