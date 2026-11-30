/** Codes d'erreur stables renvoyés par l'API : le front s'appuie dessus, jamais sur le message. */
const STATUS_BY_CODE = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof STATUS_BY_CODE;

/**
 * Erreur à lancer depuis n'importe quel controller ou service :
 *   throw new HttpError('NOT_FOUND', 'Véhicule introuvable');
 * Elle est transformée en réponse JSON par le middleware `errorHandler`.
 */
export class HttpError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
    this.status = STATUS_BY_CODE[code];
  }
}
