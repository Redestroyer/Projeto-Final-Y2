import type { UsuarioRepository } from "@/repositories";

export class UsuarioService {
  constructor(
    public readonly repository: UsuarioRepository
  ){}
}