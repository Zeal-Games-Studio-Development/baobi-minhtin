import { products } from "@/data/products";
import { news } from "@/data/news";
import { CATEGORY_LABEL } from "@/lib/products/types";
import { plainDescriptionToHtml } from "@/lib/products/description";
import { nonBlankSeoText, type SeoOverrides } from "@/lib/seo";
import { mediaCollections, supportedImageTypes } from "@/lib/directus-media";
import { migrateBundledMedia, setupMedia } from "./cms-media";
import { localizeStudio } from "./cms-studio-vi";

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Set " + name + " before running cms:init");
  return value;
}

const baseUrl = requiredEnv("DIRECTUS_PUBLIC_URL").replace(/\/$/, "");
const readerEmail = "directus-web-reader@minhtinjsc.com";
const policyName = "Minh Tín website reader";
const skipSeed = process.argv.includes("--skip-seed") || process.argv.includes("--media-only");

type FieldType = "string" | "text" | "json" | "boolean" | "integer" | "date" | "timestamp";
type Item = { id: number; slug: string };
type User = { id: string; role: string | null; policies: { policy: string }[]; status: string };
type Permission = { id: number; action: string; collection: string };

function field(
  name: string,
  type: FieldType,
  options: { required?: boolean; defaultValue?: unknown; choices?: { text: string; value: string }[]; unique?: boolean; html?: boolean } = {},
) {
  const { required = false, defaultValue, choices, unique = false, html = false } = options;
  const interfaces: Record<FieldType, string> = {
    string: "input", text: "input-multiline", json: "input-code", boolean: "boolean",
    integer: "input", date: "datetime", timestamp: "datetime",
  };
  return {
    field: name,
    type,
    schema: { is_nullable: !required, is_unique: unique, default_value: defaultValue },
    meta: {
      required,
      interface: choices ? "select-dropdown" : html ? "input-rich-text-html" : interfaces[type],
      options: choices ? { choices } : type === "json" ? { language: "json" } : undefined,
    },
  };
}

function choices(values: string[]) {
  return values.map((value) => ({ text: value, value }));
}

function seoField(name: "seoTitle" | "seoDescription", type: "string" | "text", label: string) {
  const definition = field(name, type);
  return {
    ...definition,
    meta: {
      ...definition.meta,
      width: "full",
      translations: ["en-US", "vi-VN"].map((language) => ({ language, translation: label })),
    },
  };
}

const sharedFields = [
  field("slug", "string", { required: true, unique: true }),
  field("status", "string", { required: true, defaultValue: "draft", choices: choices(["draft", "published"]) }),
  field("listingOrder", "integer"),
  field("seo", "json"),
  seoField("seoTitle", "string", "SEO Title"),
  seoField("seoDescription", "text", "SEO Description"),
  {
    field: "seoMigrated", type: "boolean", schema: { default_value: false },
    meta: { hidden: true, readonly: true },
  },
];

const collections = [
  {
    name: "products",
    icon: "inventory_2",
    displayTemplate: "{{name}}",
    fields: [
      ...sharedFields,
      field("name", "string", { required: true }),
      field("category", "string", {
        required: true,
        choices: Object.entries(CATEGORY_LABEL).map(([value, text]) => ({ value, text })),
      }),
      field("categoryLabel", "string", { required: true }),
      field("shortDescription", "text", { required: true }),
      field("longDescriptionHtml", "text", { html: true }),
      field("priceLabel", "string", { required: true }),
      field("images", "json", { required: true }),
      field("detailImages", "json"),
      field("specs", "json"),
      field("featured", "boolean", { required: true, defaultValue: false }),
      field("createdAt", "timestamp"),
    ],
    entries: products.map((product) => ({ featured: false, ...product })),
  },
  {
    name: "news",
    icon: "article",
    displayTemplate: "{{title}}",
    fields: [
      ...sharedFields,
      field("title", "string", { required: true }),
      field("publishedAt", "date", { required: true }),
      field("displayDate", "string", { required: true }),
      field("tag", "string", { required: true, choices: choices(["Vận Hành", "Sản Phẩm", "Hoạt Động", "Sự Kiện", "Công Nghệ"]) }),
      field("image", "json"),
      field("images", "json"),
      field("excerpt", "text", { required: true }),
      field("bodyHtml", "text", { required: true, html: true }),
      field("author", "json"),
    ],
    entries: news,
  },
];

function query(path: string, params: Record<string, string>) {
  return path + "?" + new URLSearchParams(params);
}

type StudioFieldMeta = { group?: string | null; sort?: number | null };
type StudioField = { field: string; meta: StudioFieldMeta | null };
type ExistingSeo = SeoOverrides & { id: number; seoMigrated?: boolean };

async function migrateProductDescriptions(
  read: <T>(path: string) => Promise<T>,
  update: (path: string, body: unknown) => Promise<unknown>,
) {
  const fields = await read<{ field: string; meta: { note?: string } | null }[]>("/fields/products");
  const legacy = fields.find(({ field }) => field === "longDescription");
  const migratedNote = "Dữ liệu cũ đã được chuyển sang Long Description HTML.";
  if (!legacy || legacy.meta?.note === migratedNote) return;

  const products = await read<{ id: number; longDescription: string | null; longDescriptionHtml: string | null }[]>(
    query("/items/products", {
      fields: "id,longDescription,longDescriptionHtml", limit: "-1",
      "filter[longDescription][_nnull]": "true",
    }),
  );
  let migrated = 0;
  for (const product of products) {
    if (!product.longDescription?.trim() || product.longDescriptionHtml?.trim()) continue;
    await update("/items/products/" + product.id, {
      longDescriptionHtml: plainDescriptionToHtml(product.longDescription),
    });
    migrated++;
  }
  await update("/fields/products/longDescription", { meta: { hidden: true, readonly: true, note: migratedNote } });
  console.log("products: migrated detailed descriptions for " + migrated + " items");
}

async function setupSeo(
  read: <T>(path: string) => Promise<T>,
  update: (path: string, body: unknown) => Promise<unknown>,
) {
  const layouts = {
    news: { title: "title", description: "excerpt" },
    products: { title: "name", description: "longDescriptionHtml" },
  };
  for (const [collection, layout] of Object.entries(layouts)) {
    const itemPath = "/items/" + collection;
    const fieldPath = "/fields/" + collection;
    const items = await read<ExistingSeo[]>(query(itemPath, {
      fields: "id,seo,seoTitle,seoDescription,seoMigrated", limit: "-1",
      "filter[seo][_nnull]": "true",
    }));
    let migrated = 0;
    for (const item of items) {
      if (item.seoMigrated || !item.seo) continue;
      await update(itemPath + "/" + item.id, {
        seoTitle: item.seoTitle ?? nonBlankSeoText(item.seo.title) ?? null,
        seoDescription: item.seoDescription ?? nonBlankSeoText(item.seo.description) ?? null,
        seoMigrated: true,
      });
      migrated++;
    }
    await update(fieldPath + "/seo", { meta: { hidden: true } });

    const fields = (await read<StudioField[]>(fieldPath))
      .filter((entry): entry is { field: string; meta: StudioFieldMeta } => entry.meta !== null)
      .sort((a, b) => (a.meta.sort ?? Infinity) - (b.meta.sort ?? Infinity));
    const pairs = [
      { source: layout.title, target: "seoTitle" },
      { source: layout.description, target: "seoDescription" },
    ].map(({ source, target }) => {
      const sourceField = fields.find(({ field }) => field === source);
      const targetField = fields.find(({ field }) => field === target);
      if (!sourceField || !targetField) throw new Error("Missing field in " + collection + " SEO layout");
      return { source: sourceField, target: targetField };
    });
    for (const group of new Set(pairs.map(({ source }) => source.meta.group ?? null))) {
      const ordered = fields
        .filter((entry) => (entry.meta.group ?? null) === group && !pairs.some(({ target }) => target === entry))
        .flatMap((entry) => {
          const pair = pairs.find(({ source }) => source === entry);
          return pair ? [entry, pair.target] : [entry];
        });
      for (const [index, entry] of ordered.entries()) {
        const sort = index + 1;
        if (entry.meta.sort === sort && (entry.meta.group ?? null) === group) continue;
        await update(fieldPath + "/" + entry.field, { meta: { sort, group } });
      }
    }
    console.log(collection + ": migrated SEO for " + migrated + " items");
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  const { method = "GET", body, token } = options;
  const multipart = body instanceof FormData;
  const response = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(token && { Authorization: "Bearer " + token }),
      ...(body !== undefined && !multipart && { "Content-Type": "application/json" }),
    },
    body: body === undefined || multipart ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({})) as { errors?: { extensions?: { code?: string } }[] };
    const code = error.errors?.[0]?.extensions?.code;
    throw new Error(method + " " + path + " failed (" + [response.status, code].filter(Boolean).join(" ") + ")");
  }
  if (response.status === 204) return undefined as T;
  return ((await response.json()) as { data: T }).data;
}

async function main() {
  const { access_token: adminToken } = await request<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: { email: requiredEnv("DIRECTUS_ADMIN_EMAIL"), password: requiredEnv("DIRECTUS_ADMIN_PASSWORD"), mode: "json" },
  });

  const read = <T>(path: string) => request<T>(path, { token: adminToken });
  const create = <T>(path: string, body: unknown) => request<T>(path, { method: "POST", token: adminToken, body });
  const update = (path: string, body: unknown) => request(path, { method: "PATCH", token: adminToken, body });

  if (process.argv.includes("--remove-product-ctas")) {
    const fieldsPath = "/fields/products";
    const fields = await read<{ field: string }[]>(fieldsPath);
    if (!fields.some(({ field }) => field === "ctas")) {
      console.log("Directus products.ctas is already absent");
      return;
    }

    await request(fieldsPath + "/ctas", { method: "DELETE", token: adminToken });
    const remainingFields = await read<{ field: string }[]>(fieldsPath);
    if (remainingFields.some(({ field }) => field === "ctas")) {
      throw new Error("Directus products.ctas still exists after deletion");
    }
    console.log("Removed Directus products.ctas");
    return;
  }

  if (process.argv.includes("--studio-vi")) {
    await localizeStudio({ read, update });
    return;
  }

  const readerToken = requiredEnv("DIRECTUS_READ_TOKEN");
  const existingCollections = await read<{ collection: string }[]>("/collections");
  for (const collection of collections) {
    if (!existingCollections.some((entry) => entry.collection === collection.name)) {
      await create("/collections", {
        collection: collection.name,
        schema: {},
        meta: { icon: collection.icon, display_template: collection.displayTemplate },
        fields: [{
          field: "id",
          type: "integer",
          schema: { is_primary_key: true, has_auto_increment: true },
          meta: { hidden: true, readonly: true },
        }, ...collection.fields],
      });
    } else {
      const fieldsPath = "/fields/" + collection.name;
      const existingFields = await read<{
        field: string;
        schema: { is_nullable: boolean } | null;
        meta: { required: boolean } | null;
      }[]>(fieldsPath);
      for (const definition of collection.fields) {
        if (!existingFields.some((entry) => entry.field === definition.field)) {
          await create(fieldsPath, definition);
        }
      }
      if (collection.name === "products") {
        const specs = existingFields.find(({ field }) => field === "specs");
        if (specs?.schema?.is_nullable === false || specs?.meta?.required) {
          await update(fieldsPath + "/specs", {
            schema: { is_nullable: true },
            meta: { required: false },
          });
          console.log("products: specs is now optional");
        }
      }
    }

    if (skipSeed) continue;
    let inserted = 0;
    for (const entry of collection.entries) {
      const path = "/items/" + collection.name;
      const existing = await read<Item[]>(query(path, { "filter[slug][_eq]": entry.slug, fields: "id", limit: "1" }));
      if (existing.length) continue;
      await create(path, { ...entry, status: "published" });
      inserted++;
    }
    console.log(collection.name + ": imported " + inserted + " of " + collection.entries.length);
  }

  await migrateProductDescriptions(read, update);
  await setupSeo(read, update);

  const mediaFolder = await setupMedia({ read, create, update });
  await migrateBundledMedia({ read, create, update }, mediaFolder);
  await localizeStudio({ read, update });

  const policies = await read<{ id: string; app_access: boolean; admin_access: boolean }[]>(
    query("/policies", { "filter[name][_eq]": policyName, fields: "id,app_access,admin_access", limit: "2" }),
  );
  if (policies.length > 1 || policies.some((policy) => policy.admin_access || policy.app_access)) {
    throw new Error("An incompatible Directus policy already uses the website reader name");
  }
  const policy = policies[0] ?? await create<{ id: string }>("/policies", {
    name: policyName, icon: "public", app_access: false, admin_access: false,
  });

  const permissions = await read<Permission[]>(query("/permissions", {
    "filter[policy][_eq]": policy.id, fields: "id,action,collection", limit: "-1",
  }));
  const readerRules = [
    ...collections.map(({ name, fields }) => ({
      collection: name,
      permissions: { status: { _eq: "published" } },
      fields: ["id", "media", "mediaManaged", ...fields.map(({ field }) => field).filter((field) => field !== "seoMigrated")],
    })),
    ...Object.values(mediaCollections).map(({ collection }) => ({
      collection,
      permissions: { parent: { status: { _eq: "published" } } },
      fields: ["id", "file", "kind", "alt", "sort"],
    })),
    {
      collection: "directus_files",
      permissions: { type: { _in: [...supportedImageTypes] } },
      fields: ["id", "type"],
    },
  ];
  if (permissions.some((permission) =>
    permission.action !== "read" || !readerRules.some(({ collection }) => collection === permission.collection)
  )) {
    throw new Error("The website reader policy has unexpected permissions");
  }
  for (const { collection, ...rule } of readerRules) {
    const matches = permissions.filter((permission) => permission.collection === collection);
    if (matches.length > 1) throw new Error("Duplicate website reader permissions for " + collection);
    if (matches[0]) {
      await update("/permissions/" + matches[0].id, rule);
    } else {
      await create("/permissions", { policy: policy.id, collection, action: "read", ...rule });
    }
  }

  const [reader] = await read<User[]>(query("/users", {
    "filter[email][_eq]": readerEmail, fields: "id,role,policies.policy,status", limit: "1",
  }));
  if (reader) {
    if (reader.role || reader.status !== "active" || reader.policies.length !== 1 || reader.policies[0].policy !== policy.id) {
      throw new Error("An incompatible Directus user already uses the website reader email");
    }
    await update("/users/" + reader.id, { token: readerToken });
  } else {
    await create("/users", { email: readerEmail, status: "active", token: readerToken, policies: [{ policy: policy.id }] });
  }

  for (const collection of collections) {
    await request("/items/" + collection.name + "?fields=id,media.file&limit=1", { token: readerToken });
  }
  console.log("Directus website reader verified");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Directus initialization failed");
  process.exitCode = 1;
});
