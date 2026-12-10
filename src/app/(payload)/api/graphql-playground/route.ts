import config from '@payload-config';
import { GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes';
import { NextResponse } from 'next/server';

const handler = GRAPHQL_PLAYGROUND_GET(config);

export async function GET(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return handler(req);
}
