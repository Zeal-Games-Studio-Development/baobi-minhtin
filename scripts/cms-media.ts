import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { basename, extname, relative, resolve } from "node:path";
import { imageMimeTypes, mediaCollections, supportedImageTypes, type MediaParent } from "@/lib/directus-media";

type Admin = {
  read<T>(path: string): Promise<T>;
  create<T>(path: string, body: unknown): Promise<T>;
  update(path: string, body: unknown): Promise<unknown>;
};

type Image = { src: string; alt: string };
type LegacyEntry = {
  id: number;
  mediaManaged?: boolean | null;
  image?: Image | null;
  images?: Image[] | null;
  detailImages?: Image[] | null;
};

type MediaRow = { kind: string; sort: number | null; file: string };

function query(path: string, params: Record<string, string>) {
  return path + "?" + new URLSearchParams(params);
}

export async function setupMedia(admin: Admin) {
  const folders = await admin.read<{ id: string }[]>(query("/folders", {
    "filter[name][_eq]": "Ảnh website", "filter[parent][_null]": "true", fields: "id", limit: "2",
  }));
  if (folders.length > 1) throw new Error("Multiple Directus folders named Ảnh website");
  const folder = folders[0] ?? await admin.create<{ id: string }>("/folders", { name: "Ảnh website" });
  const collections = await admin.read<{ collection: string }[]>("/collections");
  const relations = await admin.read<{ collection: string; field: string }[]>("/relations");

  for (const parent of Object.keys(mediaCollections) as MediaParent[]) {
    const { collection, kinds } = mediaCollections[parent];
    const existing = await admin.read<{ field: string }[]>("/fields/" + parent);
    if (!existing.some(({ field }) => field === "mediaManaged")) {
      await admin.create("/fields/" + parent, {
        field: "mediaManaged", type: "boolean", schema: { default_value: false },
        meta: { hidden: true, readonly: true },
      });
    }
    if (!existing.some(({ field }) => field === "media")) {
      await admin.create("/fields/" + parent, {
        field: "media", type: "alias",
        meta: {
          special: ["o2m"], interface: "list-o2m", width: "full",
          options: { enableCreate: true, enableSelect: false, template: "{{kind}} · {{file.title}}" },
          note: "Chọn ảnh từ File Library hoặc tải ảnh mới lên.",
          translations: [{ language: "vi-VN", translation: "Ảnh từ thư viện" }],
        },
      });
    }

    if (!collections.some((entry) => entry.collection === collection)) {
      await admin.create("/collections", {
        collection,
        schema: {},
        meta: { icon: "photo_library", hidden: true, sort_field: "sort" },
        fields: [
          {
            field: "id", type: "integer",
            schema: { is_primary_key: true, has_auto_increment: true },
            meta: { hidden: true, readonly: true },
          },
          { field: "parent", type: "integer", meta: { special: ["m2o"], hidden: true } },
          {
            field: "file", type: "uuid", schema: { is_nullable: false },
            meta: {
              special: ["file"], interface: "file-image", required: true,
              options: { folder: folder.id, allowedMimeTypes: [...supportedImageTypes] },
            },
          },
          {
            field: "kind", type: "string", schema: { is_nullable: false, default_value: kinds[0] },
            meta: {
              interface: "select-dropdown", required: true,
              options: { choices: kinds.map((value) => ({
                value, text: { cover: "Ảnh bìa", gallery: "Bộ ảnh", detail: "Ảnh chi tiết" }[value],
              })) },
            },
          },
          { field: "alt", type: "string", meta: { interface: "input", note: "Mô tả ảnh" } },
          { field: "sort", type: "integer", meta: { hidden: true } },
        ],
      });
    }
    if (!relations.some((relation) => relation.collection === collection && relation.field === "parent")) {
      await admin.create("/relations", {
        collection, field: "parent", related_collection: parent,
        schema: { on_delete: "CASCADE" },
        meta: { one_field: "media", sort_field: "sort", one_deselect_action: "delete" },
      });
    }
    if (!relations.some((relation) => relation.collection === collection && relation.field === "file")) {
      await admin.create("/relations", {
        collection, field: "file", related_collection: "directus_files",
        schema: { on_delete: "RESTRICT" },
      });
    }

    for (const legacyField of parent === "news" ? ["image", "images"] : ["images", "detailImages"]) {
      await admin.update("/fields/" + parent + "/" + legacyField, {
        schema: { is_nullable: true }, meta: { hidden: true, required: false },
      });
    }
  }
  return folder.id;
}

async function bundledImage(src: unknown) {
  if (typeof src !== "string" || !src.startsWith("/images/")) return null;
  const root = resolve("public");
  const path = resolve(root, "." + src);
  const mime = imageMimeTypes[extname(path).toLowerCase() as keyof typeof imageMimeTypes];
  const relativePath = relative(root, path).replaceAll("\\", "/");
  if (!relativePath.startsWith("images/") || !mime) return null;
  try {
    if (!(await stat(path)).isFile()) return null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
  return { path, mime };
}

export async function migrateBundledMedia(admin: Admin, folder: string) {
  const filesByPath = new Map<string, string>();
  for (const parent of Object.keys(mediaCollections) as MediaParent[]) {
    const { collection } = mediaCollections[parent];
    const fields = parent === "news"
      ? "id,mediaManaged,image,images"
      : "id,mediaManaged,images,detailImages";
    const items = await admin.read<LegacyEntry[]>(query("/items/" + parent, { fields, limit: "-1" }));
    let migrated = 0;
    for (const item of items) {
      if (item.mediaManaged) continue;
      const groups: Record<string, Image[]> = parent === "news"
        ? { cover: item.image ? [item.image] : [], gallery: item.images ?? [] }
        : { gallery: item.images ?? [], detail: item.detailImages ?? [] };
      const images = await Promise.all(Object.entries(groups).flatMap(([kind, group]) =>
        group.map(async (image, sort) => ({ kind, image, sort: sort + 1, source: await bundledImage(image?.src) })),
      ));
      if (!images.length || images.some(({ source }) => !source)) continue;

      const mediaPath = "/items/" + collection;
      const existing = await admin.read<MediaRow[]>(query(mediaPath, {
        "filter[parent][_eq]": String(item.id), fields: "kind,sort,file", limit: "-1",
      }));
      for (const { kind, image, sort, source } of images) {
        if (existing.some((row) => row.kind === kind && row.sort === sort)) continue;
        let file = filesByPath.get(image.src);
        if (!file) {
          const name = "seed-" + createHash("sha256").update(image.src).digest("hex").slice(0, 16) + "-" + basename(source!.path);
          const [previous] = await admin.read<{ id: string }[]>(query("/files", {
            "filter[folder][_eq]": folder, "filter[filename_download][_eq]": name, fields: "id", limit: "1",
          }));
          if (previous) {
            file = previous.id;
          } else {
            const form = new FormData();
            form.set("folder", folder);
            form.set("title", basename(source!.path));
            form.set("file", new Blob([new Uint8Array(await readFile(source!.path))], { type: source!.mime }), name);
            file = (await admin.create<{ id: string }>("/files", form)).id;
          }
          filesByPath.set(image.src, file);
        }
        await admin.create(mediaPath, { parent: item.id, kind, file, alt: image.alt, sort });
      }
      await admin.update("/items/" + parent + "/" + item.id, { mediaManaged: true });
      migrated++;
    }
    console.log(parent + ": migrated images for " + migrated + " items");
  }
}
