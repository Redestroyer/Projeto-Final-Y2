import type { PlanoBase } from "./Plano";
import type { AlunoBase } from "./Usuario";

export enum SituacaoMensalidade {
  Aberto = "Aberto",
  Pago = "Pago",
  Vencido = "Vencido"
}
export interface MensalidadeBase {
  id: number;
  valor: number;
  situacao: SituacaoMensalidade;
  vencimento: Date;
  dataPagamento?: Date;
  cpfAluno: AlunoBase["cpf"];
  idPlano: PlanoBase["id"];
};

export class MensalidadeBlank {
  valor: MensalidadeBase["valor"]
  situacao: MensalidadeBase["situacao"]
  vencimento: MensalidadeBase["vencimento"]
  dataPagamento?: MensalidadeBase["dataPagamento"]
  cpfAluno: MensalidadeBase["cpfAluno"]
  idPlano: MensalidadeBase["idPlano"]

  constructor({ valor, situacao, vencimento, dataPagamento, cpfAluno, idPlano}: Omit<MensalidadeBase, "id">) {
    this.valor = valor
    this.situacao = situacao
    this.vencimento = vencimento
    this.dataPagamento = dataPagamento
    this.cpfAluno = cpfAluno
    this.idPlano = idPlano
  }
}

export class MensalidadeDB {
  id: MensalidadeBase["id"]
  valor: MensalidadeBase["valor"]
  situacao: MensalidadeBase["situacao"]
  vencimento: MensalidadeBase["vencimento"]
  dataPagamento?: MensalidadeBase["dataPagamento"]
  cpfAluno: MensalidadeBase["cpfAluno"]
  idPlano: MensalidadeBase["idPlano"]

  constructor({ id, valor, situacao, vencimento, dataPagamento, cpfAluno, idPlano}: MensalidadeBase) {
    this.id = id
    this.valor = valor
    this.situacao = situacao
    this.vencimento = vencimento
    this.dataPagamento = dataPagamento
    this.cpfAluno = cpfAluno
    this.idPlano = idPlano
  }
}

