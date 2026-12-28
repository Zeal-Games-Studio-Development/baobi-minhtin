import { fetchPublishedImage } from "@/lib/directus";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await fetchPublishedImage(id);
  return image ?? new Response(null, { status: 404 });
}
