import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject, Injectable, Signal, signal } from '@angular/core';
import { HttpErrorService } from '../utilities/http-error.service';
import { IRoom } from '../model/interface/room';
import { Result } from '../model/interface/result';
import { catchError, filter, map, Observable, of, shareReplay, tap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ScreeningService } from '../repertoire/screening.service';

@Injectable({
  providedIn: 'root' // one global instance (I hope)
})
export class RoomService {
  private roomsUrl = '/api/Room';

  private http = inject(HttpClient);
  private errorService = inject(HttpErrorService);

  selectedRoomId = signal<number | undefined>(undefined);

  private roomsResults$ = this.http.get<IRoom[]>(this.roomsUrl) // observable
    .pipe(
      map((m: any) => ({ data: m } as Result<IRoom[]>)),
      // tap(m => console.log(JSON.stringify(m))),
      shareReplay(1),
      catchError(err => of({
        data: [],
        error: this.errorService.formatError(err)
      } as Result<IRoom[]>))
    )

  private roomsResult = toSignal( // from observable to signal
    this.roomsResults$,
    {
      initialValue: ({ data: [] } as Result<IRoom[]>)
    });
  rooms = computed(() => this.roomsResult().data);
  roomsError = computed(() => this.roomsResult().error);

  private foundRoom = computed(() => {
    const m = this.rooms();
    const id = this.selectedRoomId();
    if (m && id) {
      return m.find(room => room.id === id);
    }
    return undefined;
  })

  // get selected room
  private roomResult$ = toObservable(this.foundRoom)
    .pipe(
      filter(Boolean),
      map(m => ({ data: m } as Result<IRoom>)),
      catchError(err => of({
        data: undefined,
        error: this.errorService.formatError(err)
      } as Result<IRoom>))
    );
  private roomResult = toSignal(this.roomResult$);
  room = computed(() => this.roomResult()?.data);
  roomError = computed(() => this.roomResult()?.error);

  roomSelected(selectedRoomId: number | undefined): void {
    this.selectedRoomId.set(selectedRoomId);
  }

  updateRoom(room: IRoom) {
    return this.http.put(`${this.roomsUrl}/${room.id}`, room);
  }

  createRoom(room: IRoom) {
    return this.http.post<IRoom>(`${this.roomsUrl}`, room);
  }

}
