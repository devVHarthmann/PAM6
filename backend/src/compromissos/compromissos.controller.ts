import { Controller } from '@nestjs/common';
import { CompromissosService } from './compromissos.service';

@Controller('compromissos')
export class CompromissosController {
  constructor(private readonly compromissosService: CompromissosService) {}
}
