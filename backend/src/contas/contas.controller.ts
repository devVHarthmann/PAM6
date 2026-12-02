import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type UsuarioAutenticado,
} from '../auth/current-user.decorator.js';
import { ContaDto, PagamentoContaDto } from './conta.dto.js';
import { TipoConta } from './conta.entity.js';
import { ContasService } from './contas.service.js';

@Controller('contas')
export class ContasController {
  constructor(private readonly service: ContasService) {}

  @Get()
  listar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.service.listar(usuario.id);
  }

  @Get(':id/pagamentos')
  listarPagamentos(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.listarPagamentos(usuario.id, id);
  }

  @Get(':id')
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.buscar(usuario.id, id);
  }

  @Post()
  criar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: ContaDto) {
    return this.service.criar(usuario.id, dto);
  }

  @Post(':id/pagamentos')
  registrarPagamento(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PagamentoContaDto,
  ) {
    return this.service.registrarPagamento(usuario.id, id, dto);
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ContaDto,
  ) {
    return this.service.atualizar(usuario.id, id, dto);
  }

  @Patch(':id/cancelar')
  cancelar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.cancelar(usuario.id, id);
  }

  @Patch(':id/reativar')
  reativar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.reativar(usuario.id, id);
  }

  @Patch('recorrencias/:id/desativar')
  desativarRecorrencia(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.desativarRecorrencia(usuario.id, id);
  }

  @Delete(':id')
  async remover(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.service.remover(usuario.id, id);
    return { status: 'removido' };
  }
}

@Controller('dividas')
export class DividasController {
  constructor(private readonly service: ContasService) {}

  @Get()
  listar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.service.listar(usuario.id, TipoConta.DIVIDA);
  }

  @Get(':id/pagamentos')
  listarPagamentos(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.listarPagamentos(usuario.id, id, TipoConta.DIVIDA);
  }

  @Get(':id')
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.buscar(usuario.id, id, TipoConta.DIVIDA);
  }

  @Post()
  criar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: ContaDto) {
    return this.service.criar(usuario.id, dto, TipoConta.DIVIDA);
  }

  @Post(':id/pagamentos')
  registrarPagamento(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PagamentoContaDto,
  ) {
    return this.service.registrarPagamento(
      usuario.id,
      id,
      dto,
      TipoConta.DIVIDA,
    );
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ContaDto,
  ) {
    return this.service.atualizar(usuario.id, id, dto, TipoConta.DIVIDA);
  }

  @Patch(':id/cancelar')
  cancelar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.cancelar(usuario.id, id, TipoConta.DIVIDA);
  }

  @Patch(':id/reativar')
  reativar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.reativar(usuario.id, id, TipoConta.DIVIDA);
  }

  @Delete(':id')
  async remover(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.service.remover(usuario.id, id, TipoConta.DIVIDA);
    return { status: 'removido' };
  }
}
