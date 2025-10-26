import { Component, inject } from '@angular/core';
import { environment } from '../environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RoomService } from './room.service';
import { RoomFormComponent } from './room-form/room-form.component';

@Component({
  selector: 'cinema-rooms',
  standalone: true,
  imports: [],
  templateUrl: './rooms.component.html',
  styleUrl: './rooms.component.css'
})
export class RoomsComponent {
  // TODO if I have time we can work on adding more rooms
  apiBaseurl = environment.apiBaseUrl;

  private roomService = inject(RoomService);
  private modalService = inject(NgbModal);

  rooms = this.roomService.rooms;
  errorMessage = this.roomService.roomsError;

  selectedRoomId = this.roomService.selectedRoomId;

  openCreateModal() {
    const modalRef = this.modalService.open(RoomFormComponent, { size: 'lg' });
    modalRef.componentInstance.saved.subscribe(() => {
      location.reload();
    });
  }

  onSelected(roomId: number): void {
    this.roomService.roomSelected(roomId);
  }


}
