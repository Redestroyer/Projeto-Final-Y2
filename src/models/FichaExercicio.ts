import type { ExercicioBase } from "./Exercicio";
import type { FichaTreinoBase } from "./FichaTreino";

export interface FichaExercicioBase {
  idFicha: FichaTreinoBase["id"];
  idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaKg?: number;
}

export class FichaExercicioBlank {
  idFicha: FichaTreinoBase["id"];
  idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaKg?: number;

  constructor({ idFicha, idExercicio, series, repeticoes, cargaKg }: FichaExercicioBase) {
    this.idFicha = idFicha;
    this.idExercicio = idExercicio;
    this.series = series;
    this.repeticoes = repeticoes;
    this.cargaKg = cargaKg;
  }
}
export class FichaExercicioDB {
  readonly idFicha: FichaTreinoBase["id"];
  readonly idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaKg?: number;

  constructor({ idFicha, idExercicio, series, repeticoes, cargaKg }: FichaExercicioBase) {
    this.idFicha = idFicha;
    this.idExercicio = idExercicio;
    this.series = series;
    this.repeticoes = repeticoes;
    this.cargaKg = cargaKg;
  }
}
