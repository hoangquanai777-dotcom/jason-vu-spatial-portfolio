import type { Metadata } from "next";
import { requireChatGPTUser } from "../chatgpt-auth";
import {
  CmsAuthorizationError,
  getSiteContent,
  requireCmsAdmin,
} from "../../lib/cms-storage";
import { StudioApp } from "./StudioApp";
import "./studio.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Studio",
  description: "Manage portfolio content and media.",
  robots: { index: false, follow: false },
};

export default async function StudioPage() {
  const user = await requireChatGPTUser("/studio");

  try {
    await requireCmsAdmin(user.email);
  } catch (error) {
    if (error instanceof CmsAuthorizationError) {
      return (
        <main className="studio-denied">
          <p>Portfolio Studio</p>
          <h1>Tài khoản này không có quyền chỉnh sửa.</h1>
          <a href="/">Quay lại website</a>
        </main>
      );
    }
    throw error;
  }

  const content = await getSiteContent();
  return <StudioApp initialConfig={content} userName={user.displayName} />;
}
