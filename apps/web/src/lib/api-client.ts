import { apiErrorSchema, type ErrorCode } from '@mygetaround/shared';
import type { z } from 'zod';

/** Erreur renvoyée par l'API, avec son code stable (voir `ERROR_CODES` dans le package partagé). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Schéma Zod qui valide la réponse : on ne fait jamais confiance aveuglément aux données reçues. */
  schema: z.ZodType<T>;
  signal?: AbortSignal;
}

/**
 * Seul point d'accès à l'API depuis le front.
 * Les cookies (session) sont envoyés automatiquement grâce à `credentials: 'include'`.
 */
export async function apiRequest<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedError = apiErrorSchema.safeParse(data);
    if (parsedError.success) {
      const { code, message } = parsedError.data.error;
      throw new ApiError(response.status, code, message);
    }
    throw new ApiError(response.status, 'INTERNAL_ERROR', 'Réponse inattendue du serveur');
  }

  return options.schema.parse(data);
}
