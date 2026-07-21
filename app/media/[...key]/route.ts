import { mediaBucket } from "../../../lib/cms-storage";

export const dynamic = "force-dynamic";

type RouteProps = {
  params: Promise<{ key: string[] }>;
};

export async function GET(_request: Request, { params }: RouteProps) {
  const { key: segments } = await params;
  const key = segments.join("/");

  if (!key || key.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  const object = await mediaBucket().get(key);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");

  return new Response(object.body, { headers });
}
