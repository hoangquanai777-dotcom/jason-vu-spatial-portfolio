import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const cmsState = sqliteTable("cms_state", {
  id: integer("id").primaryKey(),
  contentJson: text("content_json").notNull(),
  updatedAt: text("updated_at").notNull(),
  updatedBy: text("updated_by").notNull(),
});

export const siteAdmins = sqliteTable("site_admins", {
  email: text("email").primaryKey(),
  createdAt: text("created_at").notNull(),
});
