import type { FichaTreinoBase } from "./FichaTreino";

export interface TreinoRealizadoBase {
  id: number;
  data: Date;
  completo: boolean;
  idFicha: FichaTreinoBase["id"];
}

export class TreinoRealizadoBlank {
  data: Date;
  completo: boolean;
  idFicha: FichaTreinoBase["id"];

  constructor({ data, completo, idFicha }: Omit<TreinoRealizadoBase, "id">) {
    this.data = data;
    this.completo = completo;
    this.idFicha = idFicha;
  }
}

export class TreinoRealizadoDB {
  id: number;
  data: Date;
  completo: boolean;
  idFicha: FichaTreinoBase["id"];

  constructor({ id, data, completo, idFicha }: TreinoRealizadoBase) {
    this.id = id;
    this.data = data;
    this.completo = completo;
    this.idFicha = idFicha;
  }
}
