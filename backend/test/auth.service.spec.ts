import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../src/auth/auth.service.js';
import { LoginDto } from '../src/auth/auth.dto.js';
import { CriarUsuarioDto } from '../src/usuarios/usuario.dto.js';
import { Usuario } from '../src/usuarios/usuario.entity.js';
import { UsuariosService } from '../src/usuarios/usuarios.service.js';

describe('AuthService', () => {
  let storedUsuario: Usuario | null;
  const emailsBuscados: string[] = [];
  const usuariosMock = {
    criar: jest.fn(async (dto: CriarUsuarioDto & { passwordHash: string }) => {
      storedUsuario = {
        id: 'ac664c82-c3ab-48c6-8193-8cbe43cc862a',
        username: dto.username,
        nome: dto.nome,
        email: dto.email,
        telefone: dto.telefone ?? null,
        passwordHash: dto.passwordHash,
        googleId: null,
        emailVerificado: false,
        ativo: true,
        timezone: 'America/Sao_Paulo',
        ultimoAcessoEm: null,
      } as Usuario;
      return storedUsuario;
    }),
    buscarPorEmailComSenha: jest.fn(async (email: string) => {
      emailsBuscados.push(email);
      return storedUsuario;
    }),
    registrarAcesso: jest.fn(async () => undefined),
  };
  const jwtMock = {
    signAsync: jest.fn(async () => 'jwt-token'),
  };
  const service = new AuthService(
    usuariosMock as unknown as UsuariosService,
    jwtMock as unknown as JwtService,
  );
  const dto: CriarUsuarioDto = {
    username: 'maria.silva',
    nome: 'Maria Silva',
    email: 'maria@example.com',
    password: 'senha-segura-123',
  };

  beforeEach(() => {
    storedUsuario = null;
    emailsBuscados.length = 0;
    usuariosMock.criar.mockClear();
    usuariosMock.buscarPorEmailComSenha.mockClear();
    usuariosMock.registrarAcesso.mockClear();
    jwtMock.signAsync.mockClear();
  });

  it('hashes the password and returns only public account data', async () => {
    const result = await service.registrar(dto);

    expect(usuariosMock.criar).toHaveBeenCalledWith(
      expect.objectContaining({
        passwordHash: expect.not.stringContaining(dto.password),
      }),
    );
    expect(result.accessToken).toBe('jwt-token');
    expect(result.usuario).not.toHaveProperty('passwordHash');
  });

  it('authenticates with the stored hash and rejects an incorrect password', async () => {
    await service.registrar(dto);
    const login: LoginDto = {
      email: 'MARIA@example.com',
      password: dto.password,
    };

    await expect(service.entrar(login)).resolves.toMatchObject({
      accessToken: 'jwt-token',
    });
    expect(emailsBuscados).toContain('maria@example.com');
    expect(usuariosMock.buscarPorEmailComSenha).toHaveBeenCalledWith(
      'maria@example.com',
    );
    await expect(
      service.entrar({ ...login, password: 'senha-incorreta' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
