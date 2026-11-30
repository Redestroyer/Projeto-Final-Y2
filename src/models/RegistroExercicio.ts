import type { ExercicioBase } from "./Exercicio";
import type { TreinoRealizadoBase } from "./TreinoRealizado";

export interface RegistroExercicioBase {
  idTreinoRealizado: TreinoRealizadoBase["id"];
  idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaUsadaKg?: number;
}

export class RegistroExercicioBlank {
  idTreinoRealizado: TreinoRealizadoBase["id"];
  idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaUsadaKg?: number;

  constructor({ idTreinoRealizado, idExercicio, series, repeticoes, cargaUsadaKg }: RegistroExercicioBase) {
    this.idTreinoRealizado = idTreinoRealizado;
    this.idExercicio = idExercicio;
    this.series = series;
    this.repeticoes = repeticoes;
    this.cargaUsadaKg = cargaUsadaKg;
  }
}
export class RegistroExercicioDB {
  readonly idTreinoRealizado: TreinoRealizadoBase["id"];
  readonly idExercicio: ExercicioBase["id"];
  series: number;
  repeticoes: string;
  cargaUsadaKg?: number;

  constructor({ idTreinoRealizado, idExercicio, series, repeticoes, cargaUsadaKg }: RegistroExercicioBase) {
    this.idTreinoRealizado = idTreinoRealizado;
    this.idExercicio = idExercicio;
    this.series = series;
    this.repeticoes = repeticoes;
    this.cargaUsadaKg = cargaUsadaKg;
  }
}
