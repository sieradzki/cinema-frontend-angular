import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map } from 'rxjs';
import { environment } from '../../environments/environment';
import { IMovie } from '../../model/interface/movie';
import { MovieFormComponent } from '../movie-form/movie-form.component';
import { MovieService } from '../movie.service';
import { IScreening } from '../../model/interface/screening';
import { ScreeningFormComponent } from '../screening-form/screening-form.component';
import { ScreeningService } from '../../repertoire/screening.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'cinema-movie-details',
  standalone: true,
  imports: [DatePipe, NgIf, NgFor, RouterLink],
  templateUrl: './movie-details.component.html',
  styleUrl: './movie-details.component.css'
})
export class MovieDetailsComponent {
  apiBaseurl = environment.apiBaseUrl;
  currentDate = new Date();

  private route = inject(ActivatedRoute);
  private screeningService = inject(ScreeningService);
  private movieService = inject(MovieService);
  private modalService = inject(NgbModal);
  private router = inject(Router);
  auth = inject(AuthService);

  private id = toSignal(
    this.route.paramMap.pipe(map((p) => Number(p.get('id'))))
  );

  movie = this.movieService.movie;
  errorMessage = this.movieService.movieError;

  screenings = this.screeningService.movieScreenings;

  pageTitle = computed(() =>
    this.movie()
      ? `Movie Detail for: ${this.movie()?.title}`
      : 'Movie Detail'
  );

  openEditModal(movie: IMovie) {
    const modalRef = this.modalService.open(MovieFormComponent, { size: 'lg' });
    modalRef.componentInstance.movie = movie;
    modalRef.componentInstance.saved.subscribe(() => {
      this.movieService.movieSelected(movie.id);
    });
    modalRef.closed.subscribe(result => {
      if (result === 'deleted') {
        this.router.navigate(['/movies']); // Redirect to list
      } else {
        location.reload();
      }
    });
  }

  openScreeningEditModal(screening: IScreening) {
    const modalRef = this.modalService.open(ScreeningFormComponent, { size: 'lg' });
    modalRef.componentInstance.screening = screening;
    modalRef.componentInstance.movieId = this.movie()!.id;
    modalRef.componentInstance.saved.subscribe(() => {
      location.reload();
    });

  }

  openScreeningModal() {
    const modalRef = this.modalService.open(ScreeningFormComponent, { size: 'lg' });
    modalRef.componentInstance.movieId = this.movie()!.id;
    modalRef.componentInstance.saved.subscribe(() => {
      location.reload();
    });
  }

  onScreeningSelected(screeningId: number): void {
    // TODO either edit or reservation depending on the user type though it's not ideal either
    this.screeningService.screeningSelected(screeningId);
    // if user admin
    // this.openScreeningEditModal(this.movie()!.screenings.filter(s => s.id === this.selectedScreeningId())[0]); // uuh workaround cause i suck at js
  }

  constructor() {
    this.movieService.movieSelected(this.id());
  }
}
