export interface ISeat{
    id: number,
    roomId: number,
    row: number,
    number: number
    type: SeatType
}

enum SeatType
{
    Single = 0,
    Couch = 1,
    Accessible =2
}