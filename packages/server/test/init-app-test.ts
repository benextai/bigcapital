import request = require('supertest');
import { WorkerHost } from '@nestjs/bullmq';
import { INestApplication } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/modules/App/App.module';

let app: INestApplication;

const email = 'kk@kk.com';
const password = '1231231230';

let orgainzationId = '';
let authenticationToken = '';
let AuthorizationHeader = '';
let authenticatedUserId: number | undefined;

beforeAll(async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleFixture.createNestApplication();
  await app.init();

  const signinResponse = await request(app.getHttpServer())
    .post('/auth/signin')
    .send({ email, password });

  authenticationToken = signinResponse.body.access_token;
  AuthorizationHeader = `Bearer ${authenticationToken}`;
  orgainzationId = signinResponse.body.organization_id;
  authenticatedUserId = signinResponse.body.user_id;
});

// Nest runs no shutdown hook on request-scoped processors, so their workers would
// outlive the app and take the jobs queued by the next test files.
const closeWorkers = () =>
  Promise.all(
    app
      .get(DiscoveryService, { strict: false })
      .getProviders()
      .filter(({ instance }) => instance instanceof WorkerHost)
      .map(({ instance }) => instance.worker.close()),
  );

afterAll(async () => {
  await closeWorkers();
  await app.close();
});
jest.retryTimes(3, { logErrorsBeforeRetry: true });

export {
  app,
  orgainzationId,
  authenticationToken,
  AuthorizationHeader,
  authenticatedUserId,
};
