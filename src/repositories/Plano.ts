import { PlanoDB, type PlanoBlank } from "@/models";
import type { SQL } from "bun";
import { BaseRepository } from ".";

type PlanoRegister = {
  nome: string;
  valor: number;
  duracaoMeses: number;
  diaVencimento: Date;
  cobranca: string;
  ativo: boolean;
};
type PlanoRow = {
  id: number;
  nome: string;
  valor: number;
  duracaoMeses: number;
  diaVencimento: Date;
  cobranca: string;
  ativo: boolean;
};
export class PlanoRepository extends BaseRepository<PlanoBlank, PlanoRegister, PlanoDB, PlanoRow>("Plano") {
  protected async fromRow(row: PlanoRow): Promise<PlanoDB> {
    return new PlanoDB(row);
  }
  protected async intoRegister(data: PlanoBlank) {
    const { nome, valor, duracaoMeses, diaVencimento, cobranca, ativo } = data;
    return { nome, valor, duracaoMeses, diaVencimento, cobranca, ativo };
  }
  protected async fieldList(sql: SQL): Promise<SQL.Query<unknown>> {
    return sql`id, nome, duracaoMeses, valor, diaVencimento, cobranca, ativo`;
  }
  protected async intoIdentifier(sql: SQL, db: PlanoDB): Promise<SQL.Query<unknown>> {
    return sql`id = ${db.id}`;
  }

  public async consultarPorID(id: PlanoDB["id"]): Promise<PlanoDB | null> {
    const query = await this.select<[] | [PlanoRow]>({
      where: sql => sql`id = ${id}`,
      limit: 1
    });
    if (query.length == 0)
      return null;
    return await this.fromRow(query[0]);
  }
}