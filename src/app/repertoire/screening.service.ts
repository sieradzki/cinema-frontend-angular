import { computed, inject, Injectable, signal } from '@angular/core';
import { IScreening } from '../model/interface/screening';
import { HttpClient, HttpParams } from '@angular/common/http';
import { HttpErrorService } from '../utilities/http-error.service';
import { catchError, filter, map, of, shareReplay, switchMap } from 'rxjs';
import { Result } from '../model/interface/result';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MovieService } from '../movies/movie.service';

@Injectable({
  providedIn: 'root'
})
export class ScreeningService {
  private screeningsUrl = '/api/Screening';

  private http = inject(HttpClient);
  private errorService = inject(HttpErrorService);
  private movieService = inject(MovieService);

  selectedScreeningId = signal<number | undefined>(undefined);
  selectedMovieId = this.movieService.selectedMovieId;

  private params = signal<{ start?: string, end?: string }>({});

  private screeningsResult$ = toSignal(
    toObservable(computed(() => this.params())).pipe(
      switchMap(({ start, end }) => {
        let httpParams = new HttpParams();
        if (start) httpParams = httpParams.set('StartDate', start);
        if (end) httpParams = httpParams.set('EndDate', end);

        return this.http.get<IScreening[]>(this.screeningsUrl, { params: httpParams });
      }),
      map(data => ({ data, error: undefined } as Result<IScreening[]>)),
      catchError(err =>
        of({
          data: [],
          error: this.errorService.formatError(err)
        } as Result<IScreening[]>)
      ),
      shareReplay({ bufferSize: 1, refCount: false })
    ),
    { initialValue: { data: [], error: undefined } as Result<IScreening[]> }
  );

  screenings = computed(() => this.screeningsResult$().data);
  screeningsError = computed(() => this.screeningsResult$().error);

  private foundScreening = computed(() => {
    const s = this.screenings();
    const id = this.selectedScreeningId();
    if (s && id) {
      return s.find(screening => screening.id === id);
    }
    return undefined;
  })

  private screeningResult$ = toObservable(this.foundScreening)
    .pipe(
      filter(Boolean),
      map(s => ({ data: s } as Result<IScreening>)),
      catchError(err => of({
        data: undefined,
        error: this.errorService.formatError(err)
      } as Result<IScreening>))
    );

  private screeningResult = toSignal(this.screeningResult$);
  screening = computed(() => this.screeningResult()?.data);
  screeningError = computed(() => this.screeningResult()?.error);

  screeningSelected(selectedScreeningId: number | undefined): void {
    this.selectedScreeningId.set(selectedScreeningId);
  }

  private foundMovieScreenings = computed(() => {
    const s = this.screenings();
    if (s && this.selectedMovieId()) {
      return s?.filter(screening => screening.movieId === this.selectedMovieId());
    }
    return undefined;
  })

  private movieScreeningsResult$ = toObservable(this.foundMovieScreenings)
    .pipe(
      filter(Boolean),
      map(s => ({ data: s } as Result<IScreening[]>)),
      catchError(err => of({
        data: [],
        error: this.errorService.formatError(err)
      } as Result<IScreening[]>))
    )

  private movieScreeningsResult = toSignal(
    this.movieScreeningsResult$,
    {
      initialValue: ({ data: [] } as Result<IScreening[]>)
    });

  movieScreenings = computed(() => this.movieScreeningsResult().data);
  movieScreeningsError = computed(() => this.movieScreeningsResult().error);

  updateScreening(screening: IScreening) {
    return this.http.put(`${this.screeningsUrl}/${screening.id}`, screening)
  }

  createScreening(screening: IScreening, movieId: number) {
    return this.http.post<IScreening>(`${this.screeningsUrl}/${movieId}`, screening);
  }

  fetchRange(startIso: string, endIso: string) {
    this.params.set({ start: startIso, end: endIso });
  }

  constructor() { }
}
