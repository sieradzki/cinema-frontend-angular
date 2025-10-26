import { computed, inject, Injectable, signal } from '@angular/core';
import { IReservation } from '../model/interface/reservation';
import { HttpClient, HttpParams } from '@angular/common/http';
import { HttpErrorService } from '../utilities/http-error.service';
import { catchError, filter, map, of, shareReplay } from 'rxjs';
import { Result } from '../model/interface/result';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ScreeningService } from '../repertoire/screening.service';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private reservationsUrl = '/api/Reservation';

  private http = inject(HttpClient);
  private errorService = inject(HttpErrorService);
  private screeningService = inject(ScreeningService);

  selectedReservationId = signal<number | undefined>(undefined);
  selectedScreeningId = this.screeningService.selectedScreeningId;

  private reservationsResult$ = this.http.get<IReservation[]>(this.reservationsUrl)
    .pipe(
      map((s: any) => ({ data: s } as Result<IReservation[]>)),
      shareReplay(1),
      catchError(err => of({
        data: [],
        error: this.errorService.formatError(err)
      } as Result<IReservation[]>))
    )

  private reservationsResult = toSignal(
    this.reservationsResult$,
    {
      initialValue: ({ data: [] } as Result<IReservation[]>)
    });
  reservations = computed(() => this.reservationsResult().data);
  reservationsError = computed(() => this.reservationsResult().error);

  private foundReservation = computed(() => {
    const s = this.reservations();
    const id = this.selectedReservationId();
    if (s && id) {
      return s.find(reservation => reservation.id === id);
    }
    return undefined;
  })

  private reservationResult$ = toObservable(this.foundReservation)
    .pipe(
      filter(Boolean),
      map(s => ({ data: s } as Result<IReservation>)),
      catchError(err => of({
        data: undefined,
        error: this.errorService.formatError(err)
      } as Result<IReservation>))
    );

  private reservationResult = toSignal(this.reservationResult$);
  reservation = computed(() => this.reservationResult()?.data);
  reservationError = computed(() => this.reservationResult()?.error);

  reservationSelected(selectedReservationId: number | undefined): void {
    if (selectedReservationId)
      this.selectedReservationId.set(selectedReservationId);
  }

  private foundScreeningReservations = computed(() => {
    const s = this.reservations();
    if (s && this.selectedScreeningId()) {
      return s?.filter(reservation => reservation.screeningId === this.selectedScreeningId());
    }
    return undefined;
  })

  private screeningReservationsResult$ = toObservable(this.foundScreeningReservations)
    .pipe(
      filter(Boolean),
      map(s => ({ data: s } as Result<IReservation[]>)),
      catchError(err => of({
        data: [],
        error: this.errorService.formatError(err)
      } as Result<IReservation[]>))
    )

  private screeningReservationsResult = toSignal(
    this.screeningReservationsResult$,
    {
      initialValue: ({ data: [] } as Result<IReservation[]>)
    });

  screeningReservations = computed(() => this.screeningReservationsResult().data);
  screeningReservationsError = computed(() => this.screeningReservationsResult().error);

  updateReservation(reservation: IReservation) {
    return this.http.put(`${this.reservationsUrl}/${reservation.id}`, reservation)
  }

  createReservation(reservation: IReservation, screeningId: number) {
    return this.http.post<IReservation>(`${this.reservationsUrl}/${screeningId}`, reservation);
  }

  cancelReservation(reservationId: number) {
    return this.http.put(`${this.reservationsUrl}/${reservationId}/cancel`, {});
  }

  payReservation(reservationId: number) {
    return this.http.put(`${this.reservationsUrl}/${reservationId}/paid`, {});
  }

  reserveSeat(reservationId: number, seatId: number) {
    return this.http.post(`${this.reservationsUrl}/${reservationId}/reserve-seat`, { "seatId": seatId });
  }

  cancelSeat(reservationId: number, seatId: number) {
    return this.http.post(`${this.reservationsUrl}/${reservationId}/cancel-seat`, { "seatId": seatId });
  }

  getUserReservations(userId: string) {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<IReservation[]>(`${this.reservationsUrl}/by-user`, { params });
  }

  constructor() { }
}
