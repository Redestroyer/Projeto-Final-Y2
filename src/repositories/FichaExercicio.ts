import type { SQL } from "bun";

import { ExercicioDB, FichaExercicioDB, FichaTreinoDB, type FichaExercicioBlank } from "@/models";
import { BaseRepository } from ".";

type FichaExercicioRegister = {
  idFicha: number;
  idExercicio: number;
  series: number;
  repeticoes: string;
  cargaKg?: number;
};
type FichaExercicioRow = {
  idFicha: number;
  idExercicio: number;
  series: number;
  repeticoes: string;
  cargaKg?: number;
};
export class FichaExercicioRepository extends BaseRepository<FichaExercicioBlank, FichaExercicioRegister, FichaExercicioDB, FichaExercicioRow>("FichaExercicio") {
  protected async fromRow(row: FichaExercicioRow): Promise<FichaExercicioDB> {
    return new FichaExercicioDB(row);
  }
  protected async intoRegister({ idFicha, idExercicio, series, repeticoes, cargaKg }: FichaExercicioBlank): Promise<FichaExercicioRegister> {
    return { idFicha, idExercicio, series, repeticoes, cargaKg };
  }
  protected async intoIdentifier(sql: SQL, db: FichaExercicioDB): Promise<SQL.Query<unknown>> {
    return sql`idFicha = ${db.idFicha} and idExercicio = ${db.idExercicio}`;
  }
  protected async fieldList(sql: SQL): Promise<SQL.Query<unknown>> {
    return sql`id, nome, grupoMuscular, equipamento, nivel, descricaoExecucao, ativo`
  }

  public async consultar(ficha: FichaTreinoDB | FichaExercicioDB["idFicha"], exercicio: ExercicioDB | FichaExercicioDB["idExercicio"]): Promise<FichaExercicioDB | null> {
    if (typeof ficha == "object") ficha = ficha.id;
    if (typeof exercicio == "object") exercicio = exercicio.id;
    const query = await this.select<[] | [FichaExercicioRow]>({
      where: sql => [sql`idFicha = ${ficha satisfies number}`, sql`idExercicio = ${exercicio satisfies number}`],
      limit: 1,
    });
    if (query.length == 0)
      return null;
    return await this.fromRow(query[0]);
  }

  public async listarPorFicha(ficha: FichaTreinoDB | FichaExercicioDB["idFicha"]): Promise<FichaExercicioDB[]> {
    if (typeof ficha == "object") ficha = ficha.id;
    const query = await this.select({
      where: sql => sql`idFicha = ${ficha}`
    });
    return await this.fromRows(query);
  }

  public remover(fichaExercicio: FichaExercicioDB): Promise<boolean>;
  public remover(ficha: FichaTreinoDB | FichaExercicioDB["idFicha"], exercicio: ExercicioDB | FichaExercicioDB["idExercicio"]): Promise<boolean>;
  public async remover(...args:
    [fichaExercicio: FichaExercicioDB] |
    [ficha: FichaTreinoDB | FichaExercicioDB["idFicha"], exercicio: ExercicioDB | FichaExercicioDB["idExercicio"]]
  ): Promise<boolean> {
    const [idFicha, idExercicio] = args.length == 2
      ? args.map(e => typeof e == "number" ? e : e.id)
      : [args[0].idFicha, args[0].idExercicio];
    const result = await this.delete({
      where: sql => [sql`idFicha = ${idFicha}`, sql`idExercicio = ${idExercicio}`],
      limit: 1
    });
    return result.affectedRows != 0;
  }
}