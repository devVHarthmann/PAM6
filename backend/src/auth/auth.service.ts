import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { scrypt as scryptCallback, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { CriarUsuarioDto } from '../usuarios/usuario.dto.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { LoginDto } from './auth.dto.js';

const scrypt = promisify(scryptCallback);

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async registrar(dto: CriarUsuarioDto) {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = (await scrypt(dto.password, salt, 64)) as Buffer;
    try {
      const usuario = await this.usuariosService.criar({
        ...dto,
        passwordHash: `${salt}:${derivedKey.toString('hex')}`,
      });
      return this.gerarResposta(usuario);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        (typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === '23505')
      ) {
        throw new ConflictException('E-mail ou nome de usuário já cadastrado.');
      }
      throw error;
    }
  }

  async entrar(dto: LoginDto) {
    const usuario = await this.usuariosService.buscarPorEmailComSenha(
      dto.email.trim().toLowerCase(),
    );
    if (
      !usuario ||
      !usuario.ativo ||
      !(await this.verificarSenha(dto.password, usuario.passwordHash))
    ) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }
    await this.usuariosService.registrarAcesso(usuario.id);
    return this.gerarResposta(usuario);
  }

  private async verificarSenha(password: string, passwordHash: string) {
    const [salt, savedKey] = passwordHash.split(':');
    if (!salt || !savedKey || !/^[a-f0-9]+$/i.test(savedKey)) return false;
    const derivedKey = (await scrypt(
      password,
      salt,
      savedKey.length / 2,
    )) as Buffer;
    const expectedKey = Buffer.from(savedKey, 'hex');
    return (
      derivedKey.length === expectedKey.length &&
      timingSafeEqual(derivedKey, expectedKey)
    );
  }

  private async gerarResposta(usuario: {
    id: string;
    email: string;
    username: string;
    nome: string;
    emailVerificado: boolean;
  }) {
    const accessToken = await this.jwtService.signAsync({
      sub: usuario.id,
      email: usuario.email,
    });
    return {
      accessToken,
      usuario: {
        id: usuario.id,
        username: usuario.username,
        nome: usuario.nome,
        email: usuario.email,
        emailVerificado: usuario.emailVerificado,
      },
    };
  }
}
