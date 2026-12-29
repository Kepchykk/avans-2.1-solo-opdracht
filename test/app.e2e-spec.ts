import { ValidationPipe, INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { PassportModule } from '@nestjs/passport';
import request from 'supertest';
import { AppController } from '../src/app.controller.js';
import { AppService } from '../src/app.service.js';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { JwtStrategy } from '../src/auth/jwt.strategy.js';
import { CatalogusController } from '../src/catalogus/catalogus.controller.js';
import { CatalogusService } from '../src/catalogus/catalogus.service.js';

const jwtSecret = 'e2e-test-secret';

describe('App (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  const authService = {
    login: vi.fn(),
    me: vi.fn(),
  };
  const catalogusService = {
    findAll: vi.fn(),
    findOpties: vi.fn(),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PassportModule.register({ defaultStrategy: 'jwt' }), JwtModule.register({ secret: jwtSecret })],
      controllers: [AppController, AuthController, CatalogusController],
      providers: [
        AppService,
        JwtStrategy,
        { provide: ConfigService, useValue: { get: () => jwtSecret } },
        { provide: AuthService, useValue: authService },
        { provide: CatalogusService, useValue: catalogusService },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
    jwtService = moduleFixture.get(JwtService);
    authService.login.mockReset().mockResolvedValue({ access_token: 'test-access-token' });
    authService.me.mockReset().mockResolvedValue({ id: 42, naam: 'Test Student' });
    catalogusService.findAll.mockReset().mockResolvedValue([]);
    catalogusService.findOpties.mockReset().mockResolvedValue({});
  });

  it('/ (GET) returns the application greeting', () => {
    return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });

  it('rejects login requests with an invalid email address', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'geen-email', wachtwoord: 'geheim' })
      .expect(400);
  });

  it('accepts a valid login request', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'student@example.com', wachtwoord: 'geheim' })
      .expect(201)
      .expect({ access_token: 'test-access-token' });
  });

  it('rejects protected requests without a JWT', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('uses the user identity from a valid JWT on protected routes', async () => {
    const token = jwtService.sign({ sub: 42, rol: 'student' });

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect({ id: 42, naam: 'Test Student' });

    expect(authService.me).toHaveBeenCalledWith(42);
  });

  it('allows an authenticated request to the catalogus', () => {
    const token = jwtService.sign({ sub: 42, rol: 'student' });

    return request(app.getHttpServer())
      .get('/catalogus')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect([]);
  });

  afterEach(async () => {
    await app?.close();
  });
});
