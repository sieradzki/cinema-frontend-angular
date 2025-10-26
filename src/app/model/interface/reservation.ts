import { ISeat } from "./seat"

export interface IReservation {
    id?: number,
    userId: string,
    screeningId?: number,
    status: ReservationStatus
    seats?: ISeat[]
}

export enum ReservationStatus
{
    Reserved = 0,
    Paid = 1,
    Cancelled = 2
}