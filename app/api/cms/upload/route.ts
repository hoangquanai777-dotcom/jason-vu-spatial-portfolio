import { getChatGPTUser } from "../../../chatgpt-auth";
import {
  CmsAuthorizationError,
  mediaBucket,
  requireCmsAdmin,
} from "../../../../lib/cms-storage";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 850_000;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

  try {
    await requireCmsAdmin(user.email);
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "Chưa chọn ảnh." }, { status: 400 });
    }
    if (!EXTENSIONS[file.type]) {
      return Response.json(
        { error: "Chỉ hỗ trợ JPG, PNG, WebP, AVIF hoặc GIF." },
        { status: 400 },
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: "Ảnh sau khi tối ưu vẫn quá lớn. Hãy thử ảnh JPG hoặc WebP." },
        { status: 400 },
      );
    }

    const extension = EXTENSIONS[file.type];
    const safeName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "image";
    const key = `uploads/${new Date().getUTCFullYear()}/${crypto.randomUUID()}-${safeName}.${extension}`;

    await mediaBucket().put(key, file.stream(), {
      httpMetadata: { contentType: file.type },
      customMetadata: { uploadedBy: user.email.toLowerCase() },
    });

    return Response.json({ url: `/media/${key}`, key });
  } catch (error) {
    if (error instanceof CmsAuthorizationError) {
      return Response.json({ error: "Bạn không có quyền upload ảnh." }, { status: 403 });
    }
    console.error("CMS upload error:", error);
    return Response.json({ error: "Không thể upload ảnh lúc này." }, { status: 500 });
  }
}
