import { proxyBlockMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ blockId: string }> },
) {
  const { blockId } = await context.params;
  return proxyBlockMedia(blockId);
}
