import { Controller, Get, Query } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  CurrentUser,
  type UsuarioAutenticado,
} from '../auth/current-user.decorator.js';
import { DashboardService } from './dashboard.service.js';

class DashboardQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(9999)
  ano?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  mes?: number;
}

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('resumo')
  resumo(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query() query: DashboardQueryDto,
  ) {
    const agora = new Date();
    return this.dashboardService.resumo(
      usuario.id,
      query.ano ?? agora.getFullYear(),
      query.mes ?? agora.getMonth() + 1,
    );
  }
}
