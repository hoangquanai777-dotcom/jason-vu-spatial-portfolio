import { cache } from "react";
import { env } from "cloudflare:workers";
import {
  siteConfig,
  type PortfolioPage,
  type PortfolioProject,
  type SiteConfig,
} from "../app/site-config";

const CREATE_CMS_STATE = `
  CREATE TABLE IF NOT EXISTS cms_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    content_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL
  )
`;

const CREATE_SITE_ADMINS = `
  CREATE TABLE IF NOT EXISTS site_admins (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  )
`;

let schemaReady: Promise<void> | null = null;

function database(): D1Database {
  if (!env.DB) {
    throw new Error("CMS database binding is unavailable.");
  }
  return env.DB;
}

export function mediaBucket(): R2Bucket {
  if (!env.MEDIA) {
    throw new Error("CMS media storage binding is unavailable.");
  }
  return env.MEDIA;
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const db = database();
      await db.batch([
        db.prepare(CREATE_CMS_STATE),
        db.prepare(CREATE_SITE_ADMINS),
      ]);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

export const getSiteContent = cache(async (): Promise<SiteConfig> => {
  try {
    await ensureSchema();
    const row = await database()
      .prepare("SELECT content_json FROM cms_state WHERE id = 1")
      .first<{ content_json: string }>();

    if (!row) return siteConfig;
    return validateSiteConfig(JSON.parse(row.content_json));
  } catch (error) {
    console.error("CMS content fallback:", error);
    return siteConfig;
  }
});

export async function requireCmsAdmin(email: string) {
  await ensureSchema();
  const normalizedEmail = email.trim().toLowerCase();
  const db = database();
  const existing = await db
    .prepare("SELECT email FROM site_admins ORDER BY created_at ASC LIMIT 1")
    .first<{ email: string }>();

  if (!existing) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO site_admins (email, created_at) VALUES (?, ?)",
      )
      .bind(normalizedEmail, new Date().toISOString())
      .run();
  }

  const admin = await db
    .prepare("SELECT email FROM site_admins WHERE email = ?")
    .bind(normalizedEmail)
    .first<{ email: string }>();

  if (!admin) {
    throw new CmsAuthorizationError();
  }
}

export async function saveSiteContent(input: unknown, email: string) {
  await requireCmsAdmin(email);
  const content = validateSiteConfig(input);
  const serialized = JSON.stringify(content);

  if (serialized.length > 900_000) {
    throw new CmsValidationError("Nội dung quá lớn để lưu.");
  }

  const now = new Date().toISOString();
  await database()
    .prepare(
      `INSERT INTO cms_state (id, content_json, updated_at, updated_by)
       VALUES (1, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         content_json = excluded.content_json,
         updated_at = excluded.updated_at,
         updated_by = excluded.updated_by`,
    )
    .bind(serialized, now, email.trim().toLowerCase())
    .run();

  return { content, updatedAt: now };
}

export class CmsAuthorizationError extends Error {
  constructor() {
    super("You are not authorized to edit this portfolio.");
    this.name = "CmsAuthorizationError";
  }
}

export class CmsValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CmsValidationError";
  }
}

function validateSiteConfig(input: unknown): SiteConfig {
  if (!isRecord(input)) {
    throw new CmsValidationError("Dữ liệu website không hợp lệ.");
  }

  const mark = requiredString(input.mark, "Tên portfolio", 120);
  const socialLabel = requiredString(input.socialLabel, "Nhãn mạng xã hội", 80);

  if (!Array.isArray(input.socials) || input.socials.length > 12) {
    throw new CmsValidationError("Danh sách mạng xã hội không hợp lệ.");
  }

  const socials = input.socials.map((item, index) => {
    if (!isRecord(item)) {
      throw new CmsValidationError(`Mạng xã hội ${index + 1} không hợp lệ.`);
    }
    return {
      label: requiredString(item.label, "Tên mạng xã hội", 80),
      shortLabel: requiredString(item.shortLabel, "Ký hiệu mạng xã hội", 8),
      href: safeHref(item.href),
    };
  });

  const home = validatePage(input.home, "home");

  if (!Array.isArray(input.pages) || input.pages.length > 60) {
    throw new CmsValidationError("Danh sách project không hợp lệ.");
  }

  const pages = input.pages.map((page, index) =>
    validatePage(page, `project-${index + 1}`),
  );
  const slugs = new Set<string>();
  for (const page of pages) {
    if (slugs.has(page.slug)) {
      throw new CmsValidationError(`Slug “${page.slug}” đang bị trùng.`);
    }
    slugs.add(page.slug);
  }

  return { mark, socialLabel, socials, home, pages };
}

function validatePage(input: unknown, fallbackSlug: string): PortfolioPage {
  if (!isRecord(input)) {
    throw new CmsValidationError("Nội dung trang không hợp lệ.");
  }
  if (!isRecord(input.background)) {
    throw new CmsValidationError("Cấu hình ảnh nền không hợp lệ.");
  }
  if (!Array.isArray(input.titleLines) || !Array.isArray(input.subtitleLines)) {
    throw new CmsValidationError("Tiêu đề trang không hợp lệ.");
  }
  if (!Array.isArray(input.buttons) || input.buttons.length > 24) {
    throw new CmsValidationError("Danh sách nút không hợp lệ.");
  }

  const rawSlug = optionalString(input.slug) || fallbackSlug;
  const slug = rawSlug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  if (!slug) throw new CmsValidationError("Slug của trang không hợp lệ.");

  const titleLines = input.titleLines
    .slice(0, 8)
    .map((line) => requiredString(line, "Dòng tiêu đề", 180));
  const subtitleLines = input.subtitleLines
    .slice(0, 12)
    .map((line) => requiredString(line, "Dòng mô tả", 240));

  if (!titleLines.length || !subtitleLines.length) {
    throw new CmsValidationError("Mỗi trang cần ít nhất một dòng tiêu đề và mô tả.");
  }

  const fallbackProjects =
    siteConfig.pages.find((page) => page.slug === slug)?.projects ?? [];
  const rawProjects = input.projects === undefined ? fallbackProjects : input.projects;
  if (!Array.isArray(rawProjects) || rawProjects.length > 80) {
    throw new CmsValidationError("Danh sách project trong nhóm không hợp lệ.");
  }
  const projects = rawProjects.map((project, index) =>
    validateProject(project, index),
  );
  const projectSlugs = new Set<string>();
  for (const project of projects) {
    if (projectSlugs.has(project.slug)) {
      throw new CmsValidationError(
        `Project “${project.slug}” đang bị trùng trong nhóm ${slug}.`,
      );
    }
    projectSlugs.add(project.slug);
  }

  return {
    slug,
    pageLabel: requiredString(input.pageLabel, "Nhãn trang", 120),
    eyebrow: optionalString(input.eyebrow)?.slice(0, 160),
    titleLines,
    subtitleLines,
    description: optionalString(input.description)?.slice(0, 1200),
    align: input.align === "left" ? "left" : "center",
    textColor: safeCssValue(input.textColor, "#f7f6f0", 80),
    background: {
      image: optionalString(input.background.image)?.slice(0, 1000),
      position: safeCssValue(input.background.position, "center", 100),
      fallback: safeCssValue(input.background.fallback, "#77796d", 100),
      overlay: safeCssValue(
        input.background.overlay,
        "rgba(0, 0, 0, 0.2)",
        800,
      ),
      credit: optionalString(input.background.credit)?.slice(0, 240),
    },
    buttons: input.buttons.map((button, index) => validateButton(button, index)),
    projects,
    showSocials: input.showSocials !== false,
  };
}

function validateProject(input: unknown, index: number): PortfolioProject {
  if (!isRecord(input)) {
    throw new CmsValidationError(`Project ${index + 1} không hợp lệ.`);
  }

  const title = requiredString(input.title, "Tên project", 180);
  const rawSlug = optionalString(input.slug) || title;
  const slug = rawSlug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
  if (!slug) {
    throw new CmsValidationError(`Đường dẫn của project ${index + 1} không hợp lệ.`);
  }

  if (!Array.isArray(input.images) || input.images.length > 120) {
    throw new CmsValidationError(`Gallery của project “${title}” không hợp lệ.`);
  }

  const images = input.images.map((image, imageIndex) => {
    if (!isRecord(image)) {
      throw new CmsValidationError(
        `Ảnh ${imageIndex + 1} trong project “${title}” không hợp lệ.`,
      );
    }
    return {
      url: safeMediaHref(image.url),
      alt: requiredString(image.alt, "Mô tả ảnh", 240),
      caption: optionalString(image.caption)?.slice(0, 500),
    };
  });

  const coverImage = optionalString(input.coverImage);
  return {
    slug,
    title,
    subtitle: optionalString(input.subtitle)?.slice(0, 280),
    year: optionalString(input.year)?.slice(0, 80),
    description: optionalString(input.description)?.slice(0, 5000),
    coverImage: coverImage ? safeMediaHref(coverImage) : undefined,
    coverPosition: safeCssValue(input.coverPosition, "center", 100),
    images,
  };
}

function validateButton(input: unknown, index: number) {
  if (!isRecord(input) || !isRecord(input.style)) {
    throw new CmsValidationError(`Nút ${index + 1} không hợp lệ.`);
  }
  return {
    text: requiredString(input.text, "Chữ trên nút", 120),
    href: safeHref(input.href),
    ariaLabel: optionalString(input.ariaLabel)?.slice(0, 160),
    style: {
      color: safeCssValue(input.style.color, "#171814", 100),
      background: safeCssValue(
        input.style.background,
        "rgba(255,255,255,.34)",
        200,
      ),
      borderColor: safeCssValue(input.style.borderColor, "currentColor", 120),
      hoverColor: safeCssValue(input.style.hoverColor, "#ffffff", 100),
      hoverBackground: safeCssValue(input.style.hoverBackground, "#171814", 200),
      fontSize: safeCssValue(input.style.fontSize, "0.7rem", 40),
      height: safeCssValue(input.style.height, "3.15rem", 40),
      padding: safeCssValue(input.style.padding, "0.75rem 1.25rem", 80),
      radius: safeCssValue(input.style.radius, "999px", 40),
    },
  };
}

function safeHref(value: unknown) {
  const href = requiredString(value, "Đường dẫn", 1000);
  if (
    href.startsWith("/") ||
    href.startsWith("https://") ||
    href.startsWith("http://") ||
    href.startsWith("mailto:")
  ) {
    return href;
  }
  throw new CmsValidationError(`Đường dẫn “${href}” không được hỗ trợ.`);
}

function safeMediaHref(value: unknown) {
  const href = safeHref(value);
  if (/["'<>\r\n]/.test(href)) {
    throw new CmsValidationError("Đường dẫn ảnh không hợp lệ.");
  }
  return href;
}

function safeCssValue(value: unknown, fallback: string, limit: number) {
  const result = optionalString(value)?.slice(0, limit) || fallback;
  if (/url\s*\(|expression\s*\(|[<>]/i.test(result)) {
    throw new CmsValidationError("Giá trị giao diện không hợp lệ.");
  }
  return result;
}

function requiredString(value: unknown, label: string, limit: number) {
  const result = optionalString(value)?.slice(0, limit);
  if (!result) throw new CmsValidationError(`${label} không được để trống.`);
  return result;
}

function optionalString(value: unknown) {
  return typeof value === "string" ? value.trim() : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
