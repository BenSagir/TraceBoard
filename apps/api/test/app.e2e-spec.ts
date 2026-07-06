import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('TraceBoard API (e2e)', () => {
  let app: INestApplication<App>;
  let aliceToken: string;
  let bobToken: string;
  let firstCardId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const aliceLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'password123' })
      .expect(200);
    aliceToken = aliceLogin.body.accessToken;

    const bobLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'bob@example.com', password: 'password123' })
      .expect(200);
    bobToken = bobLogin.body.accessToken;

    const boards = await request(app.getHttpServer())
      .get('/boards')
      .set('Authorization', `Bearer ${aliceToken}`)
      .expect(200);

    const boardDetail = await request(app.getHttpServer())
      .get(`/boards/${boards.body[0].id}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .expect(200);
    firstCardId = boardDetail.body.columns[0].cards[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/login', () => {
    it('rejects an unknown email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'nobody@example.com', password: 'whatever' })
        .expect(401);
    });

    it('rejects a wrong password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'alice@example.com', password: 'wrong-password' })
        .expect(401);
    });
  });

  describe('GET /auth/me', () => {
    it('rejects requests without a token', () => {
      return request(app.getHttpServer()).get('/auth/me').expect(401);
    });

    it('returns the current user for a valid token', async () => {
      const res = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .expect(200);
      expect(res.body.email).toBe('alice@example.com');
    });
  });

  describe('POST /cards/:id/comments', () => {
    it('rejects a comment mentioning someone outside the board with a clear message', async () => {
      const res = await request(app.getHttpServer())
        .post(`/cards/${firstCardId}/comments`)
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ body: 'cc @nobody can you check this' })
        .expect(400);
      expect(res.body.message).toContain('@nobody');
    });

    it('creates a comment and records a mention for a valid @handle', async () => {
      const res = await request(app.getHttpServer())
        .post(`/cards/${firstCardId}/comments`)
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ body: 'looping in @alice on this' })
        .expect(201);
      expect(res.body.body).toContain('@alice');
    });
  });
});
