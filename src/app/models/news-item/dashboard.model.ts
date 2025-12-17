export interface DashboardStats {
  totalSwimmers: number;
  swimmersGrowth: number;
  totalTrainers: number;
  newTrainers: number;
  totalBassins: number;
  totalSessions: number;
  newSessions: number;
  totalGroups: number;
  newGroups: number;
  canceledSessions: number;
  newCanceledSessions: number;
}

export interface Contact {
  id: number;
  name: string;
  message: string;
  time: string;
  isNew: boolean;
}
