import config from '@payload-config';
import { GRAPHQL_POST, REST_OPTIONS } from '@payloadcms/next/routes';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';

const graphqlHandler = GRAPHQL_POST(config);

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: req.headers });
    if (!user) {
      return NextResponse.json({ errors: [{ message: 'Authentication required.' }] }, { status: 401 });
    }
  }
  return graphqlHandler(req);
}

export const OPTIONS = REST_OPTIONS(config);
