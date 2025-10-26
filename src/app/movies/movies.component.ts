import { Component, inject } from '@angular/core';
import { SiteHeaderComponent } from "../site-header/site-header.component";
import { MovieService } from './movie.service';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { environment } from '../environments/environment';
import { RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MovieFormComponent } from './movie-form/movie-form.component';

@Component({
  selector: 'cinema-movies',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor],
  templateUrl: './movies.component.html',
  styleUrl: './movies.component.css'
})
export class MoviesComponent {
  pageTitle = 'Movies';
  apiBaseurl = environment.apiBaseUrl;

  private movieService = inject(MovieService);
  private modalService = inject(NgbModal);

  movies = this.movieService.movies;
  errorMessage = this.movieService.moviesError;

  selectedMovieId = this.movieService.selectedMovieId;

  openCreateModal() {
    const modalRef = this.modalService.open(MovieFormComponent, { size: 'lg' });
    modalRef.componentInstance.saved.subscribe(() => {
      location.reload();
    });
  }

  onSelected(movieId: number): void {
    this.movieService.movieSelected(movieId);
  }
}
