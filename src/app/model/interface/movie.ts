import { IGenre } from "./genre";
import { IScreening } from "./screening";

export interface IMovie {
    id: number,
    title: string,
    description: string | null,
    posterUrl: string | null,
    duration: number,
    genres: IGenre[],
}