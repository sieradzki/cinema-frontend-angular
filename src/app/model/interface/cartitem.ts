import { IMovie } from "./movie";
import { IScreening } from "./screening";

export interface ICartItem {
    reservationId: number, 
    screening: IScreening;
    movie: IMovie;
    seats: number[];
}