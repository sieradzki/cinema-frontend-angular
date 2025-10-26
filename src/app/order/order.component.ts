import { DatePipe, NgFor, NgIf } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, EventEmitter, inject, OnInit, Output, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../environments/environment';
import { MovieService } from '../movies/movie.service';
import { ScreeningService } from '../repertoire/screening.service';
import { RoomService } from '../rooms/room.service';
import { CartService } from '../cart/cart.service';
import { ReservationService } from '../reservations/reservation.service';
import { ReservationStatus } from '../model/interface/reservation';
import { catchError, concatMap, forkJoin, map, of, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'cinema-order',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './order.component.html',
  styleUrl: './order.component.css'
})
export class OrderComponent implements OnInit {
  @Output() buy = new EventEmitter<void>();

  apiBaseurl = environment.apiBaseUrl;

  private route = inject(ActivatedRoute);
  private screeningService = inject(ScreeningService);
  private roomService = inject(RoomService);
  private movieService = inject(MovieService);
  private reservationService = inject(ReservationService);
  private cart = inject(CartService);
  auth = inject(AuthService);

  screening = this.screeningService.screening;
  errorMessage = this.screeningService.screeningError;

  movie = this.movieService.movie;
  movieErrorMessage = this.movieService.movieError;

  room = this.roomService.room;
  roomErrorMessage = this.roomService.roomError;

  // get room seats
  roomSeats = computed(() => {
    const rm = this.room();
    return rm ? rm.seats : [];
  })
  reservedIds = computed(() => {
    const sc = this.screening();
    if (!sc) return [];
    return sc.reservations
      .filter(r => r.status != ReservationStatus.Cancelled)
      .flatMap(r =>
        r.seats!.map(s => (typeof s === 'number' ? s : s.id))
      )
  })
  selectedIds = signal<number[]>([]);

  // sorted rows
  rowArray = computed(() => {
    const rows = this.roomSeats().map(s => s.row);
    return Array.from(new Set(rows)).sort((a, b) => a - b);
  })

  // sorted seat numbersd
  colArray = computed(() => {
    const nums = this.roomSeats().map(s => s.number);
    return Array.from(new Set(nums)).sort((a, b) => a - b);
  })

  // make a seat grid
  seatsGrid = computed<any[]>(() => {
    const reserved = new Set(this.reservedIds());
    const selected = new Set(this.selectedIds());

    return this.roomSeats()
      .map(s => ({
        id: s.id,
        roomId: s.roomId,
        type: s.type,
        row: s.row,
        number: s.number,
        reserved: reserved.has(s.id),
        selected: selected.has(s.id)
      }))
      .sort((a, b) =>
        a.row === b.row
          ? a.number - b.number
          : a.row - b.row
      );
  });

  constructor() {
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(queryParams => {
      const screeningId = Number(queryParams.get('screeningId'));
      const roomId = Number(queryParams.get('roomId'));
      const movieId = Number(queryParams.get('movieId'));

      if (screeningId && roomId && movieId) {
        this.screeningService.screeningSelected(screeningId);
        this.roomService.roomSelected(roomId);
        this.movieService.movieSelected(movieId);
      } else {
        console.error('No valid query params');
      }
    });
  }

  toggleSeat(seat: any) { // todo ISeat doesn't work cause it doesn't have reserved so... do I add it to the ISeat?
    if (seat.reserved) return;
    const sel = new Set(this.selectedIds());
    sel.has(seat.id) ? sel.delete(seat.id) : sel.add(seat.id);
    this.selectedIds.set(Array.from(sel));
  }

  seatsInRow(row: number) {
    return this.seatsGrid().filter(s => s.row === row);
  }

  confirm() {
    // TODO create a reservation with reserved status here, assign seats on checkout
    const sc = this.screening();
    const mv = this.movie();
    const seats = this.selectedIds();
    if (!sc || !seats.length || !mv) {
      return;
    }

    this.reservationService.createReservation(
      { userId: this.auth.userId(), status: ReservationStatus.Reserved }, // TODO user
      sc.id
    ).pipe(
      concatMap(reservation =>
        forkJoin(
          seats
            .map(seatId =>
              this.reservationService.reserveSeat(reservation.id!, seatId)
                .pipe(catchError(() => of(null)))
            )
        )
          .pipe(
            map(() => reservation)
          )
      )
    ).subscribe({
      next: reservation => {
        this.cart.add({
          screening: sc,
          reservationId: reservation.id!,
          movie: mv,
          seats: seats
        });
        this.selectedIds.set([]);
        this.cart.goToCart();
      },
      error: err => {
        console.log('Reservation failed', err);
      }
    })
  }
}
