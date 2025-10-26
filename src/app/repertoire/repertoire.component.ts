import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { environment } from '../environments/environment';
import { MovieService } from '../movies/movie.service';
import { DatePipe, KeyValuePipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ScreeningService } from './screening.service';
import { IScreening } from '../model/interface/screening';
import { IMovie } from '../model/interface/movie';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ScreeningFormComponent } from '../movies/screening-form/screening-form.component';
import { AuthService } from '../auth/auth.service';

interface DayItem { date: Date; label: string; }

@Component({
  selector: 'cinema-repertoire',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, DatePipe],
  templateUrl: './repertoire.component.html',
  styleUrl: './repertoire.component.css'
})
export class RepertoireComponent implements OnInit {
  pageTitle = 'Repertoire'
  apiBaseurl = environment.apiBaseUrl;

  selectedDay = signal<Date>(new Date());

  auth = inject(AuthService);

  // helper for selecting screenings day like at helios
  dayItems = computed<DayItem[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return {
        date: d,
        label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
      };
    });
  });


  private movieService = inject(MovieService);
  private screeningService = inject(ScreeningService);
  private modalService = inject(NgbModal);

  movies = this.movieService.movies;
  movie = this.movieService.movie;

  screenings = this.screeningService.screenings;
  errorMessage = this.screeningService.screeningError;

  // filter for todays screenings

  todays = computed(() => {
    const sel = this.selectedDay();
    return this.screenings()?.filter(s => {
      const dt = new Date(s.timeStart);
      return dt.toDateString() === sel.toDateString();
    });
  });

  // group by movie
  grouped = computed(() => {
    const m = new Map<number, IScreening[]>();
    for (let sc of this.todays()!) {
      const arr = m.get(sc.movieId) ?? [];
      arr.push(sc);
      m.set(sc.movieId, arr);
    }
    return m;
  });

  // screenings with movie details
  moviesWithScreenings = computed(() => {
    const map = this.grouped();
    const list: { movie: IMovie; screenings: IScreening[] }[] = [];
    for (let [mid, screenings] of map) {
      const mv = this.movies()?.find(m => m.id === mid);
      if (mv) {
        list.push({ movie: mv, screenings });
      }
    }
    return list;
  })

  fmtTime(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  constructor() {
  }

  onMovieSelected(movieId: number): void {
    this.movieService.movieSelected(movieId);
  }

  openScreeningEditModal(screening: IScreening) {
    const modalRef = this.modalService.open(ScreeningFormComponent, { size: 'lg' });
    modalRef.componentInstance.screening = screening;
    modalRef.componentInstance.movieId = this.movie()!.id;
    modalRef.componentInstance.saved.subscribe(() => {
      location.reload();
    });

  }

  ngOnInit(): void {
    const s = new Date();
    s.setHours(0, 0, 0, 0);
    const e = new Date(s);
    e.setDate(s.getDate() + 6);
    const startIso = s.toISOString(), endIso = e.toISOString();

    this.screeningService.fetchRange(startIso, endIso);

    this.selectedDay.set(s);
  }

  selectDay(day: DayItem) {
    this.selectedDay.set(day.date);
  }
}
