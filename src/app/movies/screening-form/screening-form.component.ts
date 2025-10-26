import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../environments/environment';
import { IScreening } from '../../model/interface/screening';
import { ScreeningService } from '../../repertoire/screening.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IMovie } from '../../model/interface/movie';
import { timestamp } from 'rxjs';
import { ConfirmDialogComponent } from '../../confirm-dialog/confirm-dialog.component';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'cinema-screening-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './screening-form.component.html',
  styleUrl: './screening-form.component.css'
})
export class ScreeningFormComponent implements OnInit {
  apiBaseurl = environment.apiBaseUrl;
  private screeningsUrl = '/api/Screening';

  @Input() screening?: IScreening;
  @Input() movieId?: number;
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private screeningService = inject(ScreeningService);
  private http = inject(HttpClient);
  private modalService = inject(NgbModal);
  activeModal = inject(NgbActiveModal);

  form: FormGroup = this.fb.group({
    timeStart: [Date.now(), [Validators.required]],
    roomId: [1, [Validators.required]],
    price: [0, [Validators.min(1)]]
    // reservations? probably a separate tab
  })

  ngOnInit() {
    const now = new Date();
    const defaultTime = this.toLocalDatetimeInputValue(now);

    this.form.patchValue({ timeStart: defaultTime });

    if (this.screening) {
      const parsedDate = new Date(this.screening.timeStart);
      this.form.patchValue({
        timeStart: this.toLocalDatetimeInputValue(parsedDate),
        roomId: 1, //this.screening.roomId, // TODO we only need to to one room as in specs but if i want to do it later here it is
        price: this.screening.price
      })
    }
  }

  isEditMode(): boolean {
    return !!this.screening;
  }

  submit() {
    if (this.form.invalid) return;

    const formData = this.form.value;

    const timeStart = new Date(formData.timeStart);
    timeStart.setSeconds(0, 0);

    const screeningPayload: IScreening = {
      ...(this.screening ?? {}),
      ...formData,
    };

    const save$ = this.isEditMode()
      ? this.screeningService.updateScreening(screeningPayload)
      : this.screeningService.createScreening(screeningPayload, this.movieId!);

    save$.subscribe(() => {
      this.saved.emit();
      this.activeModal.close();
    });
  }
  delete() {
    if (!this.screening) return;
    const modalRef = this.modalService.open(ConfirmDialogComponent);
    modalRef.componentInstance.title = 'Delete Screening';
    modalRef.componentInstance.message = 'Are you sure?';

    modalRef.result.then((confirmed) => {
      if (confirmed) {
        this.http
          .delete(`${this.screeningsUrl}/${this.screening!.id}`)
          .subscribe(() => {
            this.activeModal.close('deleted');
          });
      }
    }).catch(() => {
      // zzz
    });
  }

  toLocalDatetimeInputValue(date: Date): string {
    // now that we changed the TimeStart in the backend it shows seconds so zzz
    const pad = (n: number) => n.toString().padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

}
