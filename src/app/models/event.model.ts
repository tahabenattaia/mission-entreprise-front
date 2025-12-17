export class Event {
    id: number;
    titre: string;
    description: string;
    lieu: string;
    date: string;
    disponible: boolean;
    nbrMax: number;

    constructor(data: Partial<Event> = {}) {
        this.id = data.id || 0;
        this.titre = data.titre || '';
        this.description = data.description || '';
        this.lieu = data.lieu || '';
        this.date = data.date || '';
        this.disponible = data.disponible !== undefined ? data.disponible : true;
        this.nbrMax = data.nbrMax || 0;
    }
} 