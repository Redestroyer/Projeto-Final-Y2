import type { MensalidadeRepository, PlanoRepository, UsuarioRepository } from "@/repositories";

export class MensalidadeService {
  constructor(
    public readonly planos: PlanoRepository,
    public readonly mensalidades: MensalidadeRepository,
    public readonly usuarios: UsuarioRepository
  ){}
}