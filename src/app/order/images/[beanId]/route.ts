import { getBeanImageStorage } from "@/lib/supabase/bean-image-storage";
import { prisma } from "@/lib/prisma";
import { idSchema } from "@/schema/id";
import { getCustomerBeanImage } from "@/usecase/bean/get-customer-bean-image";

/**
 * 注文可能な豆の画像をお客さんに返す。
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ beanId: string }> },
) {
  const { beanId } = await params;

  const beanIdParsed = idSchema.safeParse(beanId);

  if (!beanIdParsed.success) {
    return new Response(null, { status: 404 });
  }

  const bean = await getCustomerBeanImage(prisma, beanIdParsed.data);

  if (!bean?.imagePath) {
    return new Response(null, { status: 404 });
  }

  try {
    const storage = getBeanImageStorage();

    const { data, error } = await storage.download(bean.imagePath);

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
