import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity.js';
import { CriarUsuarioDto } from './usuario.dto.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async criar(
    dto: CriarUsuarioDto & { passwordHash: string },
  ): Promise<Usuario> {
    const usuario = this.usuariosRepository.create({
      username: dto.username,
      nome: dto.nome,
      email: dto.email,
      telefone: dto.telefone ?? null,
      passwordHash: dto.passwordHash,
      googleId: null,
      emailVerificado: false,
    });
    return this.usuariosRepository.save(usuario);
  }

  async buscarPorEmailComSenha(email: string): Promise<Usuario | null> {
    return this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.passwordHash')
      .where('usuario.email = :email', { email })
      .getOne();
  }

  async buscarPorId(id: string): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOneBy({ id });
    if (!usuario) throw new NotFoundException('Usuário não encontrado.');
    return usuario;
  }

  async registrarAcesso(id: string): Promise<void> {
    await this.usuariosRepository.update(id, { ultimoAcessoEm: new Date() });
  }
}
