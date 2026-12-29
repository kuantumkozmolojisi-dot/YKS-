export type DeskMemberStatus = 'idle' | 'studying' | 'break';

export interface SeatOccupant {
  id: string;
  name: string;
  track: string;
  tableIndex: number;
  seatIndex: number;
  status: DeskMemberStatus;
  subjectId: string;
  sessionStartedAt: number | null;
  todaySecs: number;
  note: string;
  character?: string;
  isCreator?: boolean;
}
