import type { SQL } from "bun";

import { RegistroExercicioDB, type RegistroExercicioBlank } from "../models/RegistroExercicio";
import { BaseRepository } from ".";
import type { ExercicioDB, TreinoRealizadoDB } from "@/models";

type RegistroExercicioRegister = {
  idTreinoRealizado: number;
  idExercicio: number;
  series: number;
  repeticoes: string;
  cargaUsadaKg?: number;
};
type RegistroExercicioRow = {
  idTreinoRealizado: number;
  idExercicio: number;
  series: number;
  repeticoes: string;
  cargaUsadaKg?: number;
};
export class RegistroExercicioRepository extends BaseRepository<RegistroExercicioBlank, RegistroExercicioRegister, RegistroExercicioDB, RegistroExercicioRow>("RegistroExercicio") {
  protected async fromRow(row: RegistroExercicioRow): Promise<RegistroExercicioDB> {
    return new RegistroExercicioDB(row);
  }
  protected async intoRegister({ idTreinoRealizado, idExercicio, series, repeticoes, cargaUsadaKg }: RegistroExercicioBlank): Promise<RegistroExercicioRegister> {
    return { idTreinoRealizado, idExercicio, series, repeticoes, cargaUsadaKg };
  }
  protected async intoIdentifier(sql: SQL, db: RegistroExercicioDB): Promise<SQL.Query<unknown>> {
    return sql`idTreinoRealizado = ${db.idTreinoRealizado} and idExercicio = ${db.idExercicio}`;
  }
  protected async fieldList(sql: SQL): Promise<SQL.Query<unknown>> {
    return sql`id, nome, grupoMuscular, equipamento, nivel, descricaoExecucao, ativo`
  }

  public async consultar(treino: TreinoRealizadoDB | RegistroExercicioDB["idTreinoRealizado"], exercicio: ExercicioDB | RegistroExercicioDB["idExercicio"]): Promise<RegistroExercicioDB | null> {
    if (typeof treino == "object") treino = treino.id;
    if (typeof exercicio == "object") exercicio = exercicio.id;
    const query = await this.select<[] | [RegistroExercicioRow]>({
      where: sql => [sql`idTreinoRealizado = ${treino satisfies number}`, sql`idExercicio = ${exercicio satisfies number}`],
      limit: 1,
    });
    if (query.length == 0)
      return null;
    return await this.fromRow(query[0]);
  }

  public async consultarPorFicha(treino: TreinoRealizadoDB | RegistroExercicioDB["idTreinoRealizado"]): Promise<RegistroExercicioDB[]> {
    if (typeof treino == "object") treino = treino.id;
    const query = await this.select({
      where: sql => sql`idTreinoRealizado = ${treino}`
    });
    return await this.fromRows(query);
  }
}