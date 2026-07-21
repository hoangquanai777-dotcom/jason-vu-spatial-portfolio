import { getChatGPTUser } from "../../../chatgpt-auth";
import {
  CmsAuthorizationError,
  CmsValidationError,
  getSiteContent,
  requireCmsAdmin,
  saveSiteContent,
} from "../../../../lib/cms-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

  try {
    await requireCmsAdmin(user.email);
    return Response.json({ content: await getSiteContent() });
  } catch (error) {
    return cmsError(error);
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

  try {
    const input = await request.json();
    const result = await saveSiteContent(input, user.email);
    return Response.json(result);
  } catch (error) {
    return cmsError(error);
  }
}

function cmsError(error: unknown) {
  if (error instanceof CmsAuthorizationError) {
    return Response.json({ error: "Bạn không có quyền chỉnh sửa site này." }, { status: 403 });
  }
  if (error instanceof CmsValidationError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  console.error("CMS config error:", error);
  return Response.json({ error: "Không thể lưu thay đổi lúc này." }, { status: 500 });
}
