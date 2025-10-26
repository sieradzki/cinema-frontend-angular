import { IReservation } from "./reservation";
import { IRoom } from "./room";

export interface IScreening {
    id: number,
    timeStart: Date,
    roomId: number,
    movieId: number,
    price: number,
    reservations: IReservation[]
}