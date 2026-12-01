import { FichaTreinoDB, TreinoRealizadoDB, type TreinoRealizadoBlank } from "@/models";
import { BaseRepository } from ".";
import type { SQL } from "bun";

type TreinoRealizadoRow = {
  id: number;
  data: Date;
  completo: boolean;
  idFicha: number;
};
type TreinoRealizadoRegister = {
  data: Date;
  completo: boolean;
  idFicha: number;
};

export class TreinoRealizadoRepository extends BaseRepository<TreinoRealizadoBlank, TreinoRealizadoRegister, TreinoRealizadoDB, TreinoRealizadoRow>("TreinoRealizado") {
  protected async fromRow(row: TreinoRealizadoRow): Promise<TreinoRealizadoDB> {
    return new TreinoRealizadoDB(row);
  }
  protected async intoRegister({ data, completo, idFicha }: TreinoRealizadoBlank) {
    return { data, completo, idFicha };
  }
  protected async fieldList(sql: SQL): Promise<SQL.Query<unknown>> {
    return sql`id, data, completo, idFicha`;
  }
  protected async intoIdentifier(sql: SQL, db: TreinoRealizadoDB): Promise<SQL.Query<unknown>> {
    return sql`id = ${db.id}`;
  }

  public async consultarPorID(id: TreinoRealizadoDB["id"]): Promise<TreinoRealizadoDB | null> {
    const query = await this.select<[] | [TreinoRealizadoRow]>({
      where: sql => sql`id = ${id}`,
      limit: 1
    });
    if (query.length == 0)
      return null;
    return await this.fromRow(query[0]);
  }

  public async listarPorFicha(ficha: FichaTreinoDB["id"]): Promise<TreinoRealizadoDB[]> {
    const query = await this.select({
      where: sql => sql`idFicha = ${ficha}`
    });
    return await this.fromRows(query);
  }
}
