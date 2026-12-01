import type { AlunoDB, ExercicioDB, FichaExercicioDB, FichaTreinoBase, FichaTreinoDB, ProfessorDB } from "@/models";
import type { ExercicioRepository, FichaExercicioRepository, FichaTreinoRepository, UsuarioRepository } from "@/repositories";

export class FichaTreinoService {
  constructor(
    public readonly fichas: FichaTreinoRepository,
    public readonly exercicios: ExercicioRepository,
    public readonly fichaExercicios: FichaExercicioRepository,
    public readonly usuarios: UsuarioRepository
  ) {}

  public async criarFicha(
    professor: ProfessorDB | ProfessorDB["cpf"],
    aluno: AlunoDB | AlunoDB["cpf"],
    inicio: Date,
    validade: Date
  ): Promise<FichaTreinoDB | null> {
    const cpfProfessor = typeof professor == "string" ? professor : professor.cpf
    const cpfAluno = typeof aluno == "string" ? aluno : aluno.cpf
    const register = { cpfProfessor, cpfAluno, inicio, validade, ativa: true } satisfies Omit<FichaTreinoBase, "id">;
    return (await this.fichas.cadastrar(register))[0] ?? null;
  }

  public async listarExercicios(ficha: FichaTreinoDB | FichaTreinoDB["id"]): Promise<{ relacao: FichaExercicioDB, exercicio: ExercicioDB }[]> {
    const idFicha = typeof ficha == "number" ? ficha : ficha.id;
    const relacoes = await this.fichaExercicios.listarPorFicha(idFicha);
    // Cada ID nas relações são únicas e referem a um exercício já cadastrado.
    return await Promise.all(relacoes.map(
      async (relacao) => ({ relacao, exercicio: (await this.exercicios.consultarPorID(relacao.idExercicio))! })
    ));
  }
  public async listarPorProfessor(professor: ProfessorDB | ProfessorDB["cpf"]): Promise<FichaTreinoDB[]> {
    const cpfProfessor = typeof professor == "string" ? professor : professor.cpf
    return this.fichas.listarPorProfessor(cpfProfessor);
  }
  public async listarPorAluno(aluno: AlunoDB | AlunoDB["cpf"]): Promise<FichaTreinoDB[]> {
    const cpfAluno = typeof aluno == "string" ? aluno : aluno.cpf
    return this.fichas.listarPorAluno(cpfAluno);
  }

  public async adicionarExercicio(
    ficha: FichaTreinoDB | FichaTreinoDB["id"],
    exercicio: ExercicioDB | ExercicioDB["id"],
    series: FichaExercicioDB["series"],
    repeticoes: FichaExercicioDB["repeticoes"],
    cargaKg?: FichaExercicioDB["cargaKg"]
  ): Promise<FichaExercicioDB | null> {
    const idFicha = typeof ficha == "number" ? ficha : ficha.id;
    const idExercicio = typeof exercicio == "number" ? exercicio : exercicio.id;
    return (await this.fichaExercicios.cadastrar({ idFicha, idExercicio, series, repeticoes, cargaKg }))[0] ?? null;
  }
  public async removerExercicio(ficha: FichaTreinoDB | FichaTreinoDB["id"], exercicio: ExercicioDB | ExercicioDB["id"]): Promise<boolean> {
    return await this.fichaExercicios.remover(ficha, exercicio);
  }
}