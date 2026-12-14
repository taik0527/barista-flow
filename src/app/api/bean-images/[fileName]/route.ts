import { z } from "zod";

import { requireBarista } from "@/lib/auth/require-barista";
import { getBeanImageStorage } from "@/lib/supabase/bean-image-storage";

/**
 * 認可されたバリスタに豆画像を返す。
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ fileName: string }> },
) {
  try {
    await requireBarista();
  } catch {
    return new Response(null, { status: 401 });
  }

  const { fileName } = await params;

  const pathSchema = z
    .string()
    .regex(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$/i,
    );

  const pathParsed = pathSchema.safeParse(fileName);

  if (!pathParsed.success) {
    return new Response(null, { status: 404 });
  }

  try {
    const storage = getBeanImageStorage();

    const { data, error } = await storage.download(pathParsed.data);

    if (error || !data) {
      return new Response(null, { status: 404 });
    }

    return new Response(data, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
