import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { IMovie } from '../../model/interface/movie';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MovieService } from '../movie.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { IGenre } from '../../model/interface/genre';
import { environment } from '../../environments/environment';
import { ConfirmDialogComponent } from '../../confirm-dialog/confirm-dialog.component';
import { ScreeningService } from '../../repertoire/screening.service';

@Component({
  selector: 'cinema-movie-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './movie-form.component.html',
  styleUrl: './movie-form.component.css'
})
export class MovieFormComponent implements OnInit {
  apiBaseurl = environment.apiBaseUrl;
  // shouldn't these be global???
  private moviesUrl = '/api/Movie';
  private genreUrl = '/api/Genre';

  @Input() movie?: IMovie; // create form if not provided
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private movieService = inject(MovieService);
  private screeningService = inject(ScreeningService);
  private http = inject(HttpClient);
  private modalService = inject(NgbModal);
  activeModal = inject(NgbActiveModal);


  form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    posterUrl: [''],
    duration: [0, [Validators.required, Validators.min(1)]]
  });

  allGenres: IGenre[] = [];
  selectedGenres: IGenre[] = [];

  ngOnInit() {
    if (this.movie) {
      this.form.patchValue({
        title: this.movie.title,
        description: this.movie.description,
        posterUrl: this.movie.posterUrl,
        duration: this.movie.duration
      });
      this.selectedGenres = this.movie.genres || [];
    }

    this.http.get<IGenre[]>(`${this.apiBaseurl}${this.genreUrl}`).subscribe((genres) => {
      this.allGenres = genres;
    });
  }

  isEditMode(): boolean {
    return !!this.movie;
  }

  submit() {
    if (this.form.invalid) return;

    const formData = this.form.value;
    const moviePayload: IMovie = {
      ...(this.movie ?? {}),
      ...formData,
      genres: this.selectedGenres, // TODO mmm but I update the genre immedietaly on post so we should fire requests on submit not on toggle, i'll do it later
      // TODO also posterUrl shoul be uploaded only on submit not on upload
      // TODO  also also we should have the ability to create genres in this modal
      screenings: this.screeningService.movieScreenings ?? []
    };

    const save$ = this.isEditMode()
      ? this.movieService.updateMovie(moviePayload)
      : this.movieService.createMovie(moviePayload);

    save$.subscribe(() => {
      this.saved.emit();
      this.activeModal.close();
    });
  }

  delete() {
    if (!this.movie) return;

    const modalRef = this.modalService.open(ConfirmDialogComponent);
    modalRef.componentInstance.title = 'Delete Movie';
    modalRef.componentInstance.message = `Are you sure you want to delete "${this.movie.title}"?`;

    modalRef.result.then((confirmed) => {
      if (confirmed) {
        this.http
          .delete(`${this.moviesUrl}/${this.movie!.id}`)
          .subscribe(() => {
            this.activeModal.close('deleted');
          });
      }
    }).catch(() => {
      // zzz
    });
  }

  uploadPoster(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.movie) return;

    const formData = new FormData();
    formData.append('file', file);

    this.http
      .post<{ posterUrl: string }>(`${this.moviesUrl}/${this.movie.id}/upload-poster`, formData)
      .subscribe(response => {
        this.form.patchValue({ posterUrl: response.posterUrl });
      });
  }

  toggleGenre(genre: IGenre) {
    if (!this.movie) return;

    const isSelected = this.selectedGenres.find((g) => g.id === genre.id);
    const action = isSelected ? 'remove-genre' : 'assign-genre';

    switch (action) {
      case 'assign-genre': {
        this.http
          .post(`${this.moviesUrl}/${this.movie.id}/assign-genre`, { genreId: genre.id })
          .subscribe(() => {
            this.selectedGenres.push(genre);
          });
        break;
      }
      case 'remove-genre': {
        this.http
          .delete(`${this.moviesUrl}/${this.movie.id}/remove-genre`, {
            body: { genreId: genre.id }
          })
          .subscribe(() => {
            this.selectedGenres = this.selectedGenres.filter(g => g.id !== genre.id);
          });
        break;
      }
    }
  }

  isGenreSelected(genre: IGenre): boolean {
    return this.selectedGenres.some((g) => g.id === genre.id);
  }
}
