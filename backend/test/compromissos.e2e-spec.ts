import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppController } from '../src/app.controller.js';
import { configurarApp } from '../src/configurar-app.js';

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    app = moduleRef.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the API health status', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });
});
