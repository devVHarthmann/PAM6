import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type UsuarioAutenticado,
} from '../auth/current-user.decorator.js';
import { CriarCompromissoDto } from './compromisso.schema.js';
import { CompromissosService } from './compromissos.service.js';
import { CompromissosQueryDto } from './compromissos-query.dto.js';

@Controller('compromissos')
export class CompromissosController {
  constructor(private readonly compromissosService: CompromissosService) {}

  @Get()
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query() query: CompromissosQueryDto,
  ) {
    return this.compromissosService.listar(usuario.id, query);
  }

  @Get(':id')
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.compromissosService.buscar(usuario.id, id);
  }

  @Post()
  criar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CriarCompromissoDto,
  ) {
    return this.compromissosService.criar(usuario.id, dto);
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CriarCompromissoDto,
  ) {
    return this.compromissosService.atualizar(usuario.id, id, dto);
  }

  @Delete(':id')
  async remover(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.compromissosService.remover(usuario.id, id);
    return { status: 'removido' };
  }
}
