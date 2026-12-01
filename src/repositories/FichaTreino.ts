import { AlunoDB, FichaTreinoBlank, FichaTreinoDB, ProfessorDB } from "@/models";
import type { SQL } from "bun";
import { BaseRepository } from ".";

type FichaTreinoRegister = {
  inicio: Date;
  validade: Date;
  ativa: boolean;
  cpfProfessor: string;
  cpfAluno: string;
};
type FichaTreinoRow = {
  id: number;
  inicio: Date;
  validade: Date;
  ativa: boolean;
  cpfProfessor: string;
  cpfAluno: string;
};
export class FichaTreinoRepository extends BaseRepository<FichaTreinoBlank, FichaTreinoRegister, FichaTreinoDB, FichaTreinoRow>("FichaTreino") {
  protected async fromRow(row: FichaTreinoRow): Promise<FichaTreinoDB> {
    return new FichaTreinoDB(row);
  }
  protected async intoRegister(data: FichaTreinoBlank) {
    const { inicio, validade, ativa, cpfProfessor, cpfAluno } = data;
    return { inicio, validade, ativa, cpfProfessor, cpfAluno };
  }
  protected async fieldList(sql: SQL): Promise<SQL.Query<unknown>> {
    return sql`id, inicio, validade, ativa, cpfProfessor, cpfAluno`;
  }
  protected async intoIdentifier(sql: SQL, db: FichaTreinoDB): Promise<SQL.Query<unknown>> {
    return sql`id = ${db.id}`;
  }

  public async consultarPorID(id: FichaTreinoDB["id"]): Promise<FichaTreinoDB | null> {
    const query = await this.select<[] | [FichaTreinoRow]>({
      where: sql => sql`id = ${id}`,
      limit: 1,
    });
    if (query.length == 0)
      return null;
    return await this.fromRow(query[0]);
  }

  public async listarPorProfessor(professor: ProfessorDB["cpf"]): Promise<FichaTreinoDB[]> {
    const query = await this.select({
      where: sql => sql`cpfProfessor = ${professor}`
    });
    return await this.fromRows(query);
  }
  public async listarPorAluno(aluno: AlunoDB["cpf"]): Promise<FichaTreinoDB[]> {
    const query = await this.select({
      where: sql => sql`cpfAluno = ${aluno}`
    });
    return await this.fromRows(query);
  }
}