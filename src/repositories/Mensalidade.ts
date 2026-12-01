import { AlunoDB, MensalidadeDB, PlanoDB, SituacaoMensalidade, type MensalidadeBlank } from "@/models";
import { BaseRepository } from ".";

type MensalidadeRegister = {
  valor: number;
  situacao: SituacaoMensalidade;
  vencimento: Date;
  dataPagamento?: Date;
  cpfAluno: string;
  idPlano: number;
};
type MensalidadeRow = {
  id: number;
  valor: number;
  situacao: SituacaoMensalidade;
  vencimento: Date;
  dataPagamento?: Date;
  cpfAluno: string;
  idPlano: number;
};
export class MensalidadeRepository extends BaseRepository<MensalidadeBlank, MensalidadeRegister, MensalidadeDB, MensalidadeRow>("Mensalidade") {
  protected async fromRow(row: MensalidadeRow): Promise<MensalidadeDB> {
    return new MensalidadeDB(row);
  }
  protected async fieldList(sql: Bun.SQL): Promise<Bun.SQL.Query<unknown>> {
    return sql`id, valor, situacao, vencimento, dataPagamento, cpfAluno, idPlano`;
  }
  protected async intoRegister({ valor, situacao, vencimento, dataPagamento, cpfAluno, idPlano }: MensalidadeBlank): Promise<MensalidadeRegister> {
    return { valor, situacao, vencimento, dataPagamento, cpfAluno, idPlano };
  }
  protected async intoIdentifier(sql: Bun.SQL, db: MensalidadeDB): Promise<Bun.SQL.Query<unknown>> {
    return sql`id = ${db.id}`;
  }

  public async listarPorAluno(aluno: AlunoDB["cpf"]): Promise<MensalidadeDB[]> {
    const query = await this.select({
      where: sql => sql`cpfAluno = ${aluno}`
    });
    return await this.fromRows(query);
  }
  public async listarPorPlano(plano: PlanoDB["id"]): Promise<MensalidadeDB[]> {
    const query = await this.select({
      where: sql => sql`cpfPlano = ${plano}`
    });
    return await this.fromRows(query);
  }
  public async listarPorSituacao(situacao: SituacaoMensalidade): Promise<MensalidadeDB[]> {
    const query = await this.select({
      where: sql => sql`situacao = ${situacao}`
    });
    return await this.fromRows(query);
  }
}
