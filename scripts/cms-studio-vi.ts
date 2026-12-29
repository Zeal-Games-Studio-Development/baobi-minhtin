const locale = "vi-VN";
const sharedLabels = {
  slug: "Đường dẫn (slug)",
  status: "Trạng thái",
  listingOrder: "Thứ tự hiển thị",
  seoTitle: "Tiêu đề SEO",
  seoDescription: "Mô tả SEO",
  media: "Ảnh từ thư viện",
};
const imageLabels = {
  file: "Tệp ảnh",
  kind: "Loại ảnh",
  alt: "Văn bản thay thế",
};
const labels = {
  products: {
    name: "Sản phẩm",
    fields: {
      ...sharedLabels,
      name: "Tên sản phẩm",
      category: "Danh mục",
      categoryLabel: "Nhãn danh mục",
      shortDescription: "Mô tả ngắn",
      longDescriptionHtml: "Mô tả chi tiết",
      priceLabel: "Giá hiển thị",
      specs: "Thông số kỹ thuật",
      ctas: "Nút hành động",
      featured: "Nổi bật",
      createdAt: "Ngày tạo",
    },
  },
  news: {
    name: "Tin tức",
    fields: {
      ...sharedLabels,
      title: "Tiêu đề bài viết",
      publishedAt: "Ngày xuất bản",
      displayDate: "Ngày hiển thị",
      tag: "Chủ đề",
      excerpt: "Tóm tắt",
      bodyHtml: "Nội dung bài viết",
      author: "Tác giả",
    },
  },
  product_images: { name: "Ảnh sản phẩm", fields: imageLabels },
  news_images: { name: "Ảnh tin tức", fields: imageLabels },
};
const statusLabels = new Map([["draft", "$t:draft"], ["published", "$t:published"]]);

type Translation = {
  language: string;
  translation: string;
  singular?: string | null;
  plural?: string | null;
};
type Choice = { text: string; value: string };
type FieldOptions = Record<string, unknown> & { choices?: Choice[] };
type Field = {
  field: string;
  meta: {
    translations?: Translation[] | null;
    options?: FieldOptions | null;
  } | null;
};
type Collection = { meta: { translations?: Translation[] | null } | null };
type Admin = {
  read<T>(path: string): Promise<T>;
  update(path: string, body: unknown): Promise<unknown>;
};

function mergeTranslation(
  existing: Translation[] | null | undefined,
  label: string,
  collection = false,
) {
  const translations = existing ?? [];
  const previous = translations.filter(({ language }) => language === locale);
  if (previous.length === 1 && previous[0].translation === label &&
    (!collection || (previous[0].singular === label && previous[0].plural === label))) return;

  return [
    ...translations.filter(({ language }) => language !== locale),
    {
      ...previous[0],
      language: locale,
      translation: label,
      ...(collection && { singular: label, plural: label }),
    },
  ];
}

function translateStatusOptions(options: FieldOptions | null | undefined) {
  const choices = options?.choices;
  if (!choices?.some(({ text, value }) => statusLabels.has(value) && text !== statusLabels.get(value))) return;
  return {
    ...options,
    choices: choices.map((choice) => ({
      ...choice,
      text: statusLabels.get(choice.value) ?? choice.text,
    })),
  };
}

export async function localizeStudio(admin: Admin) {
  const models = await Promise.all(Object.entries(labels).map(async ([collection, label]) => {
    const [definition, fields] = await Promise.all([
      admin.read<Collection>("/collections/" + collection),
      admin.read<Field[]>("/fields/" + collection),
    ]);
    const fieldsByKey = new Map(fields.map((field) => [field.field, field]));
    for (const key of Object.keys(label.fields)) {
      if (!fieldsByKey.get(key)?.meta) throw new Error("Missing Directus field " + collection + "." + key);
    }
    return { collection, label, definition, fieldsByKey };
  }));

  let updated = 0;
  for (const { collection, label, definition, fieldsByKey } of models) {
    const translations = mergeTranslation(definition.meta?.translations, label.name, true);
    if (translations) {
      await admin.update("/collections/" + collection, { meta: { translations } });
      updated++;
    }
    for (const [key, title] of Object.entries(label.fields)) {
      const field = fieldsByKey.get(key)?.meta;
      const translations = mergeTranslation(field?.translations, title);
      const options = key === "status" ? translateStatusOptions(field?.options) : undefined;
      if (!translations && !options) continue;
      await admin.update("/fields/" + collection + "/" + key, { meta: { translations, options } });
      updated++;
    }
  }

  const settings = await admin.read<{ default_language: string }>("/settings");
  if (settings.default_language !== locale) {
    await admin.update("/settings", { default_language: locale });
    updated++;
  }
  console.log("Directus Studio: Vietnamese enabled (" + updated + " metadata updates)");
}
