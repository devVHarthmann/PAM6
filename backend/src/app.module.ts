import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { CompromissosModule } from './compromissos/compromissos.module';

@Module({
  imports: [CompromissosModule],
  controllers: [AppController],
})
export class AppModule {}
