import { proxyCoverMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ pageId: string }> },
) {
  const { pageId } = await context.params;
  return proxyCoverMedia(pageId);
}
