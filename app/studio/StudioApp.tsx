"use client";

import { useMemo, useState } from "react";
import type {
  NavigationButton,
  PortfolioPage,
  PortfolioProject,
  ProjectImage,
  SiteConfig,
  SocialLink,
} from "../site-config";

type Section = "home" | "projects" | "socials";
type Notice = { tone: "success" | "error" | "info"; message: string } | null;

const defaultButtonStyle: NavigationButton["style"] = {
  color: "#171814",
  background: "rgba(255, 255, 255, 0.34)",
  borderColor: "rgba(23, 24, 20, 0.55)",
  hoverColor: "#ffffff",
  hoverBackground: "#171814",
  fontSize: "0.7rem",
  height: "3.15rem",
  padding: "0.75rem 1.25rem",
  radius: "999px",
};

export function StudioApp({
  initialConfig,
  userName,
}: {
  initialConfig: SiteConfig;
  userName: string;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [section, setSection] = useState<Section>("home");
  const [selectedProject, setSelectedProject] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const previewPage = useMemo(() => {
    if (section === "projects" && config.pages[selectedProject]) {
      return config.pages[selectedProject];
    }
    return config.home;
  }, [config, section, selectedProject]);

  function changeConfig(next: SiteConfig) {
    setConfig(next);
    setDirty(true);
    setNotice(null);
  }

  async function save() {
    setSaving(true);
    setNotice({ tone: "info", message: "Đang lưu thay đổi…" });
    try {
      const response = await fetch("/api/cms/config", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = (await response.json()) as {
        content?: SiteConfig;
        error?: string;
      };
      if (!response.ok || !data.content) {
        throw new Error(data.error || "Không thể lưu thay đổi.");
      }
      setConfig(data.content);
      setDirty(false);
      setNotice({ tone: "success", message: "Đã lưu. Website vừa được cập nhật." });
    } catch (error) {
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Không thể lưu thay đổi.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setNotice({ tone: "info", message: `Đang tối ưu ${file.name}…` });
    try {
      const preparedFile = await prepareImageForUpload(file);
      const wasOptimized = preparedFile.size < file.size;
      setNotice({
        tone: "info",
        message: `Đang tải ${file.name} · ${formatFileSize(preparedFile.size)}${
          wasOptimized ? " sau khi tối ưu" : ""
        }…`,
      });
      const body = new FormData();
      body.append("file", preparedFile);
      const response = await fetch("/api/cms/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error || "Không thể tải ảnh.");
      }
      setNotice({ tone: "success", message: "Ảnh đã tải xong. Nhớ bấm Lưu thay đổi." });
      return data.url;
    } catch (error) {
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Không thể tải ảnh.",
      });
      throw error;
    } finally {
      setUploading(false);
    }
  }

  function addProject() {
    const nextIndex = config.pages.length;
    const newPage = createPage(nextIndex + 1);
    changeConfig({ ...config, pages: [...config.pages, newPage] });
    setSelectedProject(nextIndex);
    setSection("projects");
  }

  function duplicateProject() {
    const source = config.pages[selectedProject];
    if (!source) return;
    const copy = structuredClone(source);
    copy.slug = uniqueSlug(`${source.slug}-copy`, config.pages);
    copy.pageLabel = `${source.pageLabel} / Copy`;
    const nextIndex = config.pages.length;
    changeConfig({ ...config, pages: [...config.pages, copy] });
    setSelectedProject(nextIndex);
  }

  function deleteProject() {
    const project = config.pages[selectedProject];
    if (!project || !window.confirm(`Xóa cả nhóm “${project.titleLines.join(" ")}” và mọi project bên trong?`)) {
      return;
    }
    const pages = config.pages.filter((_, index) => index !== selectedProject);
    changeConfig({ ...config, pages });
    setSelectedProject(Math.max(0, selectedProject - 1));
  }

  return (
    <main className="studio-app">
      <header className="studio-topbar">
        <div className="studio-brand">
          <span className="studio-brand__dot" />
          <div>
            <strong>Portfolio Studio</strong>
            <span>{dirty ? "Có thay đổi chưa lưu" : "Tất cả đã được lưu"}</span>
          </div>
        </div>
        <div className="studio-topbar__actions">
          <a className="studio-button studio-button--ghost" href="/" target="_blank">
            Xem website ↗
          </a>
          <button
            className="studio-button studio-button--primary"
            type="button"
            onClick={save}
            disabled={saving || uploading || !dirty}
          >
            {saving ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </div>
      </header>

      <aside className="studio-sidebar">
        <div className="studio-sidebar__intro">
          <span>Đang đăng nhập</span>
          <strong>{userName}</strong>
        </div>
        <nav aria-label="Các phần chỉnh sửa">
          <button
            className={section === "home" ? "is-active" : ""}
            onClick={() => setSection("home")}
            type="button"
          >
            <span>01</span> Trang chủ
          </button>
          <button
            className={section === "projects" ? "is-active" : ""}
            onClick={() => setSection("projects")}
            type="button"
          >
            <span>02</span> Nhóm & projects
            <small>{config.pages.length}</small>
          </button>
          <button
            className={section === "socials" ? "is-active" : ""}
            onClick={() => setSection("socials")}
            type="button"
          >
            <span>03</span> Social links
          </button>
        </nav>
        <a className="studio-signout" href="/signout-with-chatgpt?return_to=/">
          Đăng xuất
        </a>
      </aside>

      <section className="studio-editor">
        {notice ? (
          <div className={`studio-notice studio-notice--${notice.tone}`} role="status">
            {notice.message}
          </div>
        ) : null}

        {section === "home" ? (
          <>
            <EditorHeading
              kicker="Main page"
              title="Trang chủ"
              description="Chỉnh tên, giới thiệu, ảnh nền và toàn bộ nút dẫn đến project."
            />
            <EditorCard title="Nhận diện">
              <Field label="Tên nhỏ ở góc trái">
                <input
                  value={config.mark}
                  onChange={(event) => changeConfig({ ...config, mark: event.target.value })}
                />
              </Field>
              <Field label="Nhãn social media">
                <input
                  value={config.socialLabel}
                  onChange={(event) =>
                    changeConfig({ ...config, socialLabel: event.target.value })
                  }
                />
              </Field>
            </EditorCard>
            <PageEditor
              page={config.home}
              onChange={(home) => changeConfig({ ...config, home })}
              onUpload={uploadImage}
              uploading={uploading}
              linkOptions={config.pages.map((page) => ({
                label: page.eyebrow || page.titleLines.join(" "),
                href: `/${page.slug}`,
              }))}
              isHome
            />
          </>
        ) : null}

        {section === "projects" ? (
          <>
            <EditorHeading
              kicker="Collections & projects"
              title="Nhóm nội dung"
              description="Mỗi nhóm được nối với một nút ở trang chủ và có thể chứa nhiều project, mỗi project có gallery ảnh riêng."
              action={
                <button className="studio-button studio-button--primary" onClick={addProject}>
                  + Nhóm mới
                </button>
              }
            />
            <div className="project-tabs" role="tablist" aria-label="Nhóm nội dung">
              {config.pages.map((project, index) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedProject === index}
                  className={selectedProject === index ? "is-active" : ""}
                  onClick={() => setSelectedProject(index)}
                  key={`${project.slug}-${index}`}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {project.titleLines[0] || "Untitled"}
                </button>
              ))}
            </div>
            {config.pages[selectedProject] ? (
              <>
                <div className="project-actions">
                  <button type="button" onClick={duplicateProject}>Nhân bản nhóm</button>
                  <button className="is-danger" type="button" onClick={deleteProject}>
                    Xóa nhóm
                  </button>
                </div>
                <PageEditor
                  page={config.pages[selectedProject]}
                  onChange={(page) => {
                    const pages = config.pages.map((item, index) =>
                      index === selectedProject ? page : item,
                    );
                    changeConfig({ ...config, pages });
                  }}
                  onUpload={uploadImage}
                  uploading={uploading}
                />
                <CollectionProjectsEditor
                  page={config.pages[selectedProject]}
                  onChange={(page) => {
                    const pages = config.pages.map((item, index) =>
                      index === selectedProject ? page : item,
                    );
                    changeConfig({ ...config, pages });
                  }}
                  onUpload={uploadImage}
                  uploading={uploading}
                />
              </>
            ) : (
              <div className="studio-empty">
                <h2>Chưa có nhóm nội dung</h2>
                <p>Bấm “Nhóm mới” để tạo nhóm đầu tiên.</p>
              </div>
            )}
          </>
        ) : null}

        {section === "socials" ? (
          <>
            <EditorHeading
              kicker="Contact"
              title="Social links"
              description="Thay link LinkedIn, Instagram, Gmail hoặc thêm nền tảng mới."
            />
            <SocialEditor
              socials={config.socials}
              onChange={(socials) => changeConfig({ ...config, socials })}
            />
          </>
        ) : null}
      </section>

      <aside className="studio-preview">
        <div className="studio-preview__bar">
          <span>Live preview</span>
          <span>Desktop</span>
        </div>
        <MiniPreview page={previewPage} config={config} />
        <p>Preview để kiểm tra nhanh. Bấm “Xem website” sau khi lưu để xem bản đầy đủ.</p>
      </aside>
    </main>
  );
}

function PageEditor({
  page,
  onChange,
  onUpload,
  uploading,
  linkOptions,
  isHome = false,
}: {
  page: PortfolioPage;
  onChange: (page: PortfolioPage) => void;
  onUpload: (file: File) => Promise<string>;
  uploading: boolean;
  linkOptions?: { label: string; href: string }[];
  isHome?: boolean;
}) {
  return (
    <>
      <EditorCard title="Nội dung chính">
        {!isHome ? (
          <div className="field-grid field-grid--two">
            <Field label="Đường dẫn trang" hint="Chỉ dùng chữ thường, số và dấu gạch ngang.">
              <div className="slug-input">
                <span>/</span>
                <input
                  value={page.slug}
                  onChange={(event) =>
                    onChange({ ...page, slug: slugify(event.target.value) })
                  }
                />
              </div>
            </Field>
            <Field label="Nhãn nhỏ ở góc phải">
              <input
                value={page.pageLabel}
                onChange={(event) => onChange({ ...page, pageLabel: event.target.value })}
              />
            </Field>
          </div>
        ) : null}
        {!isHome ? (
          <Field label="Dòng phân loại nhỏ">
            <input
              value={page.eyebrow ?? ""}
              onChange={(event) => onChange({ ...page, eyebrow: event.target.value })}
            />
          </Field>
        ) : null}
        <Field label="Tên / tiêu đề" hint="Mỗi dòng trong ô sẽ hiển thị thành một dòng trên website.">
          <textarea
            rows={3}
            value={page.titleLines.join("\n")}
            onChange={(event) =>
              onChange({ ...page, titleLines: textToLines(event.target.value) })
            }
          />
        </Field>
        <Field label="Job titles / kỹ năng / giới thiệu" hint="Bạn có thể thêm bao nhiêu dòng tùy ý.">
          <textarea
            rows={3}
            value={page.subtitleLines.join("\n")}
            onChange={(event) =>
              onChange({ ...page, subtitleLines: textToLines(event.target.value) })
            }
          />
        </Field>
        {!isHome ? (
          <Field label="Mô tả project">
            <textarea
              rows={4}
              value={page.description ?? ""}
              onChange={(event) => onChange({ ...page, description: event.target.value })}
            />
          </Field>
        ) : null}
        <div className="field-grid field-grid--two">
          <Field label="Canh nội dung">
            <select
              value={page.align}
              onChange={(event) =>
                onChange({ ...page, align: event.target.value as "left" | "center" })
              }
            >
              <option value="center">Chính giữa</option>
              <option value="left">Bên trái</option>
            </select>
          </Field>
          <Field label="Màu chữ">
            <ColorField
              value={page.textColor}
              onChange={(textColor) => onChange({ ...page, textColor })}
            />
          </Field>
        </div>
      </EditorCard>

      <EditorCard title="Ảnh nền">
        <div className="upload-box">
          <div>
            <strong>{uploading ? "Đang tải ảnh…" : "Upload ảnh mới"}</strong>
            <span>JPG, PNG, WebP, AVIF hoặc GIF · ảnh lớn sẽ tự được tối ưu</span>
          </div>
          <label className="studio-button studio-button--ghost">
            Chọn ảnh
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              disabled={uploading}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  const image = await onUpload(file);
                  onChange({ ...page, background: { ...page.background, image } });
                } catch {
                  // The parent already shows a clear upload error.
                } finally {
                  event.target.value = "";
                }
              }}
            />
          </label>
        </div>
        <Field label="Đường dẫn ảnh hiện tại">
          <input
            value={page.background.image ?? ""}
            onChange={(event) =>
              onChange({
                ...page,
                background: { ...page.background, image: event.target.value },
              })
            }
          />
        </Field>
        <div className="field-grid field-grid--two">
          <Field label="Vị trí ảnh" hint="Ví dụ: center, center 70%, left top">
            <input
              value={page.background.position}
              onChange={(event) =>
                onChange({
                  ...page,
                  background: { ...page.background, position: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Màu nền dự phòng">
            <ColorField
              value={page.background.fallback}
              onChange={(fallback) =>
                onChange({ ...page, background: { ...page.background, fallback } })
              }
            />
          </Field>
        </div>
        <details className="advanced-fields">
          <summary>Tùy chỉnh lớp màu phủ ảnh</summary>
          <Field label="Overlay CSS" hint="Dùng rgba hoặc linear-gradient để chữ dễ đọc hơn.">
            <textarea
              rows={3}
              value={page.background.overlay}
              onChange={(event) =>
                onChange({
                  ...page,
                  background: { ...page.background, overlay: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Ghi nguồn ảnh">
            <input
              value={page.background.credit ?? ""}
              onChange={(event) =>
                onChange({
                  ...page,
                  background: { ...page.background, credit: event.target.value },
                })
              }
            />
          </Field>
        </details>
      </EditorCard>

      <ButtonEditor
        buttons={page.buttons}
        onChange={(buttons) => onChange({ ...page, buttons })}
        linkOptions={linkOptions}
      />
    </>
  );
}

function CollectionProjectsEditor({
  page,
  onChange,
  onUpload,
  uploading,
}: {
  page: PortfolioPage;
  onChange: (page: PortfolioPage) => void;
  onUpload: (file: File) => Promise<string>;
  uploading: boolean;
}) {
  const projects = page.projects;

  function patchProject(index: number, project: PortfolioProject) {
    onChange({
      ...page,
      projects: projects.map((item, itemIndex) => (itemIndex === index ? project : item)),
    });
  }

  function addProject() {
    const project = createPortfolioProject(projects.length + 1);
    project.slug = uniqueProjectSlug(project.slug, projects);
    onChange({ ...page, projects: [...projects, project] });
  }

  function duplicateProject(index: number) {
    const source = projects[index];
    const copy = structuredClone(source);
    copy.title = `${source.title} / Copy`;
    copy.slug = uniqueProjectSlug(`${source.slug}-copy`, projects);
    onChange({ ...page, projects: [...projects, copy] });
  }

  async function uploadCover(index: number, file: File) {
    const image = await onUpload(file);
    patchProject(index, { ...projects[index], coverImage: image });
  }

  async function uploadGallery(index: number, files: FileList) {
    const project = projects[index];
    const nextImages: ProjectImage[] = [...project.images];
    for (const file of Array.from(files)) {
      const url = await onUpload(file);
      nextImages.push({
        url,
        alt: project.title || file.name.replace(/\.[^.]+$/, ""),
        caption: "",
      });
    }
    patchProject(index, {
      ...project,
      coverImage: project.coverImage || nextImages[0]?.url,
      images: nextImages,
    });
  }

  return (
    <EditorCard
      title={`Projects trong nhóm (${projects.length})`}
      action={<button className="card-action" type="button" onClick={addProject}>+ Thêm project</button>}
    >
      {projects.length ? (
        <div className="collection-project-list">
          {projects.map((project, index) => {
            const cover = project.coverImage || project.images[0]?.url;
            return (
              <details className="collection-project-editor" key={`${project.slug}-${index}`} open={index === 0}>
                <summary>
                  <span className="collection-project-editor__thumb">
                    {cover ? <img src={cover} alt="" /> : String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>{project.title || "Untitled project"}</strong>
                    <small>{project.images.length} ảnh · /{page.slug}/{project.slug}</small>
                  </span>
                  <span
                    className="collection-project-editor__order"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`Đưa ${project.title || "project"} lên`}
                      onClick={() =>
                        onChange({
                          ...page,
                          projects: moveItem(projects, index, index - 1),
                        })
                      }
                    >
                      ↑ Lên
                    </button>
                    <button
                      type="button"
                      disabled={index === projects.length - 1}
                      aria-label={`Đưa ${project.title || "project"} xuống`}
                      onClick={() =>
                        onChange({
                          ...page,
                          projects: moveItem(projects, index, index + 1),
                        })
                      }
                    >
                      ↓ Xuống
                    </button>
                  </span>
                </summary>

                <div className="collection-project-editor__body">
                  <div className="project-editor-toolbar">
                    <a href={`/${page.slug}/${project.slug}`} target="_blank">Xem project ↗</a>
                    <button type="button" onClick={() => duplicateProject(index)}>Nhân bản</button>
                    <button
                      className="is-danger"
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xóa project “${project.title}”?`)) {
                          onChange({ ...page, projects: projects.filter((_, itemIndex) => itemIndex !== index) });
                        }
                      }}
                    >
                      Xóa
                    </button>
                  </div>

                  <div className="field-grid field-grid--two">
                    <Field label="Tên project">
                      <input
                        value={project.title}
                        onChange={(event) => patchProject(index, { ...project, title: event.target.value })}
                      />
                    </Field>
                    <Field label="Đường dẫn project" hint={`Hiển thị sau /${page.slug}/`}>
                      <div className="slug-input">
                        <span>/</span>
                        <input
                          value={project.slug}
                          onChange={(event) => patchProject(index, { ...project, slug: slugify(event.target.value) })}
                        />
                      </div>
                    </Field>
                  </div>

                  <div className="field-grid field-grid--two">
                    <Field label="Mô tả ngắn trên thẻ project">
                      <input
                        value={project.subtitle ?? ""}
                        onChange={(event) => patchProject(index, { ...project, subtitle: event.target.value })}
                      />
                    </Field>
                    <Field label="Năm / nhãn nhỏ">
                      <input
                        value={project.year ?? ""}
                        onChange={(event) => patchProject(index, { ...project, year: event.target.value })}
                      />
                    </Field>
                  </div>

                  <Field label="Giới thiệu project" hint="Có thể viết nhiều dòng về brief, vai trò và kết quả.">
                    <textarea
                      rows={5}
                      value={project.description ?? ""}
                      onChange={(event) => patchProject(index, { ...project, description: event.target.value })}
                    />
                  </Field>

                  <section className="project-media-section">
                    <header>
                      <div>
                        <strong>Ảnh bìa</strong>
                        <span>Hiển thị ở trang danh sách project</span>
                      </div>
                      <label className="studio-button studio-button--ghost">
                        {uploading ? "Đang tải…" : "Chọn ảnh bìa"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          disabled={uploading}
                          onChange={async (event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            try {
                              await uploadCover(index, file);
                            } catch {
                              // The parent displays upload errors.
                            } finally {
                              event.target.value = "";
                            }
                          }}
                        />
                      </label>
                    </header>
                    <div className="field-grid field-grid--two">
                      <Field label="Đường dẫn ảnh bìa">
                        <input
                          value={project.coverImage ?? ""}
                          onChange={(event) => patchProject(index, { ...project, coverImage: event.target.value })}
                        />
                      </Field>
                      <Field label="Vị trí ảnh bìa" hint="Ví dụ: center, center 70%, left top">
                        <input
                          value={project.coverPosition}
                          onChange={(event) => patchProject(index, { ...project, coverPosition: event.target.value })}
                        />
                      </Field>
                    </div>
                  </section>

                  <section className="project-media-section">
                    <header>
                      <div>
                        <strong>Gallery ảnh ({project.images.length})</strong>
                        <span>Chọn nhiều ảnh cùng lúc, sau đó sắp xếp theo ý bạn</span>
                      </div>
                      <label className="studio-button studio-button--primary">
                        {uploading ? "Đang tải…" : "+ Thêm ảnh"}
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          disabled={uploading}
                          onChange={async (event) => {
                            const files = event.target.files;
                            if (!files?.length) return;
                            try {
                              await uploadGallery(index, files);
                            } catch {
                              // The parent displays upload errors.
                            } finally {
                              event.target.value = "";
                            }
                          }}
                        />
                      </label>
                    </header>

                    {project.images.length ? (
                      <div className="gallery-editor-list">
                        {project.images.map((image, imageIndex) => (
                          <div className="gallery-editor-row" key={`${image.url}-${imageIndex}`}>
                            <img src={image.url} alt="" />
                            <div className="gallery-editor-fields">
                              <Field label="Mô tả ảnh (alt text)">
                                <input
                                  value={image.alt}
                                  onChange={(event) => {
                                    const images = project.images.map((item, itemIndex) =>
                                      itemIndex === imageIndex ? { ...item, alt: event.target.value } : item,
                                    );
                                    patchProject(index, { ...project, images });
                                  }}
                                />
                              </Field>
                              <Field label="Chú thích (không bắt buộc)">
                                <input
                                  value={image.caption ?? ""}
                                  onChange={(event) => {
                                    const images = project.images.map((item, itemIndex) =>
                                      itemIndex === imageIndex ? { ...item, caption: event.target.value } : item,
                                    );
                                    patchProject(index, { ...project, images });
                                  }}
                                />
                              </Field>
                            </div>
                            <div className="gallery-editor-actions">
                              <button type="button" onClick={() => patchProject(index, { ...project, coverImage: image.url })}>
                                Làm ảnh bìa
                              </button>
                              <button
                                type="button"
                                disabled={imageIndex === 0}
                                onClick={() => patchProject(index, { ...project, images: moveItem(project.images, imageIndex, imageIndex - 1) })}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={imageIndex === project.images.length - 1}
                                onClick={() => patchProject(index, { ...project, images: moveItem(project.images, imageIndex, imageIndex + 1) })}
                              >
                                ↓
                              </button>
                              <button
                                className="is-danger"
                                type="button"
                                onClick={() => patchProject(index, { ...project, images: project.images.filter((_, itemIndex) => itemIndex !== imageIndex) })}
                              >
                                Xóa
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="gallery-editor-empty">Chưa có ảnh trong gallery.</div>
                    )}
                  </section>
                </div>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="gallery-editor-empty">Nhóm này chưa có project. Bấm “Thêm project” để bắt đầu.</div>
      )}
    </EditorCard>
  );
}

function ButtonEditor({
  buttons,
  onChange,
  linkOptions,
}: {
  buttons: NavigationButton[];
  onChange: (buttons: NavigationButton[]) => void;
  linkOptions?: { label: string; href: string }[];
}) {
  function patch(index: number, button: NavigationButton) {
    onChange(buttons.map((item, itemIndex) => (itemIndex === index ? button : item)));
  }

  return (
    <EditorCard
      title="Navigation buttons"
      action={
        <button
          className="card-action"
          type="button"
          onClick={() =>
            onChange([
              ...buttons,
              { text: "New button", href: "/", style: { ...defaultButtonStyle } },
            ])
          }
        >
          + Thêm nút
        </button>
      }
    >
      <div className="button-list">
        {buttons.map((button, index) => (
          <details className="button-editor" key={`${index}-${button.href}`} open={index === 0}>
            <summary>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{button.text || "Untitled button"}</strong>
              <small>{button.href}</small>
            </summary>
            <div className="button-editor__body">
              {linkOptions?.length ? (
                <Field label="Chọn nhanh trang nhóm">
                  <select
                    value={linkOptions.some((option) => option.href === button.href) ? button.href : ""}
                    onChange={(event) => {
                      if (event.target.value) {
                        patch(index, { ...button, href: event.target.value });
                      }
                    }}
                  >
                    <option value="">Link tùy chỉnh</option>
                    {linkOptions.map((option) => (
                      <option value={option.href} key={option.href}>{option.label}</option>
                    ))}
                  </select>
                </Field>
              ) : null}
              <div className="field-grid field-grid--two">
                <Field label="Chữ trên nút">
                  <input
                    value={button.text}
                    onChange={(event) => patch(index, { ...button, text: event.target.value })}
                  />
                </Field>
                <Field label="Link đích">
                  <input
                    value={button.href}
                    onChange={(event) => patch(index, { ...button, href: event.target.value })}
                  />
                </Field>
              </div>
              <div className="field-grid field-grid--three">
                <Field label="Màu chữ">
                  <ColorField
                    value={button.style.color}
                    onChange={(color) => patch(index, { ...button, style: { ...button.style, color } })}
                  />
                </Field>
                <Field label="Màu nền">
                  <input
                    value={button.style.background}
                    onChange={(event) =>
                      patch(index, {
                        ...button,
                        style: { ...button.style, background: event.target.value },
                      })
                    }
                  />
                </Field>
                <Field label="Màu viền">
                  <input
                    value={button.style.borderColor}
                    onChange={(event) =>
                      patch(index, {
                        ...button,
                        style: { ...button.style, borderColor: event.target.value },
                      })
                    }
                  />
                </Field>
              </div>
              <details className="advanced-fields">
                <summary>Kích thước và hover</summary>
                <div className="field-grid field-grid--three">
                  <Field label="Cỡ chữ"><input value={button.style.fontSize} onChange={(event) => patch(index, { ...button, style: { ...button.style, fontSize: event.target.value } })} /></Field>
                  <Field label="Chiều cao"><input value={button.style.height} onChange={(event) => patch(index, { ...button, style: { ...button.style, height: event.target.value } })} /></Field>
                  <Field label="Bo góc"><input value={button.style.radius} onChange={(event) => patch(index, { ...button, style: { ...button.style, radius: event.target.value } })} /></Field>
                  <Field label="Khoảng đệm"><input value={button.style.padding} onChange={(event) => patch(index, { ...button, style: { ...button.style, padding: event.target.value } })} /></Field>
                  <Field label="Màu chữ hover"><input value={button.style.hoverColor} onChange={(event) => patch(index, { ...button, style: { ...button.style, hoverColor: event.target.value } })} /></Field>
                  <Field label="Màu nền hover"><input value={button.style.hoverBackground} onChange={(event) => patch(index, { ...button, style: { ...button.style, hoverBackground: event.target.value } })} /></Field>
                </div>
              </details>
              <div className="item-actions">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onChange(moveItem(buttons, index, index - 1))}
                >
                  ↑ Lên
                </button>
                <button
                  type="button"
                  disabled={index === buttons.length - 1}
                  onClick={() => onChange(moveItem(buttons, index, index + 1))}
                >
                  ↓ Xuống
                </button>
                <button
                  className="is-danger"
                  type="button"
                  onClick={() => onChange(buttons.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Xóa
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
    </EditorCard>
  );
}

function SocialEditor({
  socials,
  onChange,
}: {
  socials: SocialLink[];
  onChange: (socials: SocialLink[]) => void;
}) {
  return (
    <EditorCard
      title="Các kênh liên hệ"
      action={
        <button
          className="card-action"
          type="button"
          onClick={() => onChange([...socials, { label: "New link", shortLabel: "+", href: "https://" }])}
        >
          + Thêm link
        </button>
      }
    >
      <div className="social-editor-list">
        {socials.map((social, index) => (
          <div className="social-editor-row" key={`${index}-${social.label}`}>
            <div className="social-editor-row__badge">{social.shortLabel || "+"}</div>
            <Field label="Tên">
              <input
                value={social.label}
                onChange={(event) =>
                  onChange(socials.map((item, i) => i === index ? { ...item, label: event.target.value } : item))
                }
              />
            </Field>
            <Field label="Ký hiệu">
              <input
                value={social.shortLabel}
                maxLength={8}
                onChange={(event) =>
                  onChange(socials.map((item, i) => i === index ? { ...item, shortLabel: event.target.value } : item))
                }
              />
            </Field>
            <Field label="Đường dẫn">
              <input
                value={social.href}
                onChange={(event) =>
                  onChange(socials.map((item, i) => i === index ? { ...item, href: event.target.value } : item))
                }
              />
            </Field>
            <button
              className="remove-row"
              type="button"
              aria-label={`Xóa ${social.label}`}
              onClick={() => onChange(socials.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </EditorCard>
  );
}

function MiniPreview({ page, config }: { page: PortfolioPage; config: SiteConfig }) {
  return (
    <div
      className={`mini-preview mini-preview--${page.align}`}
      style={{
        color: page.textColor,
        backgroundColor: page.background.fallback,
        backgroundImage: page.background.image ? `url("${page.background.image}")` : undefined,
        backgroundPosition: page.background.position,
      }}
    >
      <div className="mini-preview__overlay" style={{ background: page.background.overlay }} />
      <div className="mini-preview__mark">{config.mark}</div>
      <div className="mini-preview__content">
        {page.eyebrow ? <span>{page.eyebrow}</span> : null}
        <strong>{page.titleLines.map((line, index) => <em key={`${line}-${index}`}>{line}</em>)}</strong>
        <p>{page.subtitleLines.join(" · ")}</p>
        <div>
          {page.buttons.slice(0, 4).map((button) => (
            <span key={`${button.text}-${button.href}`}>{button.text}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function EditorHeading({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="editor-heading">
      <div>
        <span>{kicker}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

function EditorCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="editor-card">
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      <div className="editor-card__body">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="studio-field">
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ColorField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const validColor = /^#[0-9a-f]{6}$/i.test(value) ? value : "#171814";
  return (
    <div className="color-field">
      <input type="color" value={validColor} onChange={(event) => onChange(event.target.value)} />
      <input value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function createPage(number: number): PortfolioPage {
  return {
    slug: `new-project-${number}`,
    pageLabel: `${String(number).padStart(2, "0")} / New project`,
    eyebrow: "Selected project",
    titleLines: ["NEW PROJECT"],
    subtitleLines: ["Add a short description here"],
    description: "Describe the project, your role and the outcome.",
    align: "left",
    textColor: "#f7f5ee",
    background: {
      image: "/backgrounds/home.jpg",
      position: "center",
      fallback: "#32352f",
      overlay: "linear-gradient(90deg, rgba(20,24,21,.78), rgba(20,24,21,.18))",
      credit: "",
    },
    buttons: [
      {
        text: "Back to home",
        href: "/",
        style: {
          ...defaultButtonStyle,
          color: "#f7f5ee",
          borderColor: "rgba(247,245,238,.62)",
          background: "rgba(20,24,21,.18)",
          hoverColor: "#20231f",
          hoverBackground: "#f7f5ee",
        },
      },
    ],
    projects: [],
    showSocials: true,
  };
}

function createPortfolioProject(number: number): PortfolioProject {
  return {
    slug: `new-project-${number}`,
    title: `New project ${number}`,
    subtitle: "Add a short project description",
    year: "Selected work",
    description: "Write about the brief, your role, process and outcome.",
    coverImage: "",
    coverPosition: "center",
    images: [],
  };
}

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function uniqueSlug(base: string, pages: PortfolioPage[]) {
  let candidate = slugify(base) || "project";
  let suffix = 2;
  const used = new Set(pages.map((page) => page.slug));
  while (used.has(candidate)) {
    candidate = `${slugify(base)}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function uniqueProjectSlug(base: string, projects: PortfolioProject[]) {
  let candidate = slugify(base) || "project";
  let suffix = 2;
  const used = new Set(projects.map((project) => project.slug));
  while (used.has(candidate)) {
    candidate = `${slugify(base)}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function textToLines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

const UPLOAD_TARGET_BYTES = 760_000;

async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= UPLOAD_TARGET_BYTES) return file;
  if (file.type === "image/gif") {
    throw new Error("GIF này quá lớn. Hãy đổi sang JPG hoặc WebP trước khi upload.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Trình duyệt không thể tối ưu ảnh này. Hãy lưu ảnh thành JPG hoặc WebP rồi thử lại.");
  }

  try {
    const longestSide = Math.max(bitmap.width, bitmap.height);
    let scale = Math.min(1, 2560 / longestSide);
    let quality = 0.88;
    let bestBlob: Blob | null = null;

    for (let attempt = 0; attempt < 9; attempt += 1) {
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { alpha: true });
      if (!context) throw new Error("Không thể xử lý ảnh trên trình duyệt này.");
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, width, height);

      const blob = await canvasToBlob(canvas, "image/webp", quality);
      if (!bestBlob || blob.size < bestBlob.size) bestBlob = blob;
      if (blob.size <= UPLOAD_TARGET_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "portfolio-image";
        return new File([blob], `${baseName}.webp`, {
          type: "image/webp",
          lastModified: Date.now(),
        });
      }

      if (quality > 0.62) {
        quality -= 0.08;
      } else {
        scale *= 0.82;
        quality = 0.76;
      }
    }

    throw new Error(
      bestBlob
        ? `Ảnh vẫn còn ${formatFileSize(bestBlob.size)} sau khi tối ưu. Hãy thử ảnh JPG hoặc WebP nhỏ hơn.`
        : "Ảnh vẫn quá lớn sau khi tối ưu.",
    );
  } finally {
    bitmap.close();
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Không thể tạo ảnh tối ưu."));
    }, type, quality);
  });
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
