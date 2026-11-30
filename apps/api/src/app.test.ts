import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

function buildApp(databaseUp = true) {
  return createApp({ checkDatabase: async () => databaseUp });
}

describe('GET /api/health', () => {
  it('renvoie 200 quand la base répond', async () => {
    const res = await request(buildApp(true)).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'up' });
  });

  it('renvoie 503 quand la base ne répond pas', async () => {
    const res = await request(buildApp(false)).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', database: 'down' });
  });
});

describe('Sécurité et erreurs', () => {
  it('ajoute les en-têtes de sécurité et masque Express', async () => {
    const res = await request(buildApp()).get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('renvoie une erreur 404 au format standard', async () => {
    const res = await request(buildApp()).get('/api/inexistant');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('refuse un JSON invalide avec une erreur 400', async () => {
    const res = await request(buildApp())
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{invalide');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('autorise CORS uniquement pour les origines configurées', async () => {
    const allowed = await request(buildApp())
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    const blocked = await request(buildApp())
      .get('/api/health')
      .set('Origin', 'https://site-malveillant.example');

    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });
});
