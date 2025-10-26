import { ISeat } from "./seat";

export interface IRoom{
    id: number,
    name: string,
    seats: ISeat[]
}