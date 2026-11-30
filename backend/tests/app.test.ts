import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../src/app';
import { isDatabaseUp } from '../src/config/database';

// On remplace la vraie base de données par une fausse : les tests tournent sans PostgreSQL.
vi.mock('../src/config/database', () => ({
  prisma: {},
  isDatabaseUp: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(isDatabaseUp).mockResolvedValue(true);
});

describe('GET /api/health', () => {
  it('renvoie 200 quand la base répond', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'up' });
  });

  it('renvoie 503 quand la base ne répond pas', async () => {
    vi.mocked(isDatabaseUp).mockResolvedValue(false);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', database: 'down' });
  });
});

describe('Sécurité et erreurs', () => {
  it('ajoute les en-têtes de sécurité et masque Express', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('renvoie une erreur 404 au format standard', async () => {
    const res = await request(app).get('/api/inexistant');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('refuse un JSON invalide avec une erreur 400', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{invalide');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('autorise CORS uniquement pour les origines configurées', async () => {
    const allowed = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://site-malveillant.example');

    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });
});
