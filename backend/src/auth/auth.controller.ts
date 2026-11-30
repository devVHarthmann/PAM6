import { Body, Controller, Post } from '@nestjs/common';
import { CriarUsuarioDto } from '../usuarios/usuario.dto.js';
import { Public } from './public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './auth.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('registrar')
  registrar(@Body() dto: CriarUsuarioDto) {
    return this.authService.registrar(dto);
  }

  @Public()
  @Post('login')
  entrar(@Body() dto: LoginDto) {
    return this.authService.entrar(dto);
  }
}
