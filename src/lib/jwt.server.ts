export function decodeJwtExpiry(token: string): number | null {
  const payloadSegment = token.split('.')[1];

  if (!payloadSegment) {
    return null;
  }

  try {
    const json = Buffer.from(payloadSegment, 'base64url').toString('utf-8');
    const payload: unknown = JSON.parse(json);

    if (
      typeof payload === 'object' &&
      payload !== null &&
      'exp' in payload &&
      typeof payload.exp === 'number'
    ) {
      return payload.exp * 1000;
    }

    return null;
  } catch {
    return null;
  }
}
