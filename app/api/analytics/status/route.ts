export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ enabled: process.env.WDP_MINIMAL_ANALYTICS_ENABLED === 'true' }, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
