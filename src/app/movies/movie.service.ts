import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject, Injectable, Signal, signal } from '@angular/core';
import { HttpErrorService } from '../utilities/http-error.service';
import { IMovie } from '../model/interface/movie';
import { Result } from '../model/interface/result';
import { catchError, filter, map, Observable, of, shareReplay, tap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root' // one global instance (I hope)
})
export class MovieService {
  private moviesUrl = '/api/Movie';

  private http = inject(HttpClient);
  private errorService = inject(HttpErrorService);

  selectedMovieId = signal<number | undefined>(undefined);

  private moviesResults$ = this.http.get<IMovie[]>(this.moviesUrl) // observable
    .pipe(
      map((m: any) => ({ data: m } as Result<IMovie[]>)),
      // tap(m => console.log(JSON.stringify(m))),
      shareReplay(1),
      catchError(err => of({
        data: [],
        error: this.errorService.formatError(err)
      } as Result<IMovie[]>))
    )

  private moviesResult = toSignal( // from observable to signal
    this.moviesResults$,
    {
      initialValue: ({ data: [] } as Result<IMovie[]>)
    });
  movies = computed(() => this.moviesResult().data);
  moviesError = computed(() => this.moviesResult().error);

  private foundMovie = computed(() => {
    const m = this.movies();
    const id = this.selectedMovieId();
    if (m && id) {
      return m.find(movie => movie.id === id);
    }
    return undefined;
  })

  // get selected movie
  private movieResult$ = toObservable(this.foundMovie)
    .pipe(
      filter(Boolean),
      map(m => ({ data: m } as Result<IMovie>)),
      catchError(err => of({
        data: undefined,
        error: this.errorService.formatError(err)
      } as Result<IMovie>))
    );
  private movieResult = toSignal(this.movieResult$);
  movie = computed(() => this.movieResult()?.data);
  movieError = computed(() => this.movieResult()?.error);


  movieSelected(selectedMovieId: number | undefined): void {
    this.selectedMovieId.set(selectedMovieId);
  }

  updateMovie(movie: IMovie) {
    return this.http.put(`${this.moviesUrl}/${movie.id}`, movie);
  }

  createMovie(movie: IMovie) {
    return this.http.post<IMovie>(`${this.moviesUrl}`, movie);
  }

}
