import type { ExercicioRepository, FichaTreinoRepository, RegistroExercicioRepository, TreinoRealizadoRepository } from "@/repositories";

export class TreinoRealizadoService {
  constructor(
    public readonly treinosRealizados: TreinoRealizadoRepository,
    public readonly exercicios: ExercicioRepository,
    public readonly fichas: FichaTreinoRepository,
    public readonly registros: RegistroExercicioRepository
  ){}
}