import { defineConfig } from "tinacms";

export default defineConfig({
  branch: process.env.GITHUB_BRANCH || "main",
  clientId: process.env.TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },

  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public",
    },
  },

  schema: {
    collections: [
      {
        name: "pages",
        label: "Index Page",
        path: "content/pages",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
          filename: {
            readonly: true,
          },
        },
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true,
          },
          {
            type: "string",
            name: "slug",
            label: "Slug",
            required: true,
            description: "Use `index` for the main page.",
          },
          {
            type: "string",
            name: "version",
            label: "Page Version",
            required: true,
            description: "Format: v6, v7, etc.",
          },
          {
            type: "object",
            name: "seo",
            label: "SEO",
            fields: [
              {
                type: "string",
                name: "description",
                label: "Description",
              },
              {
                type: "string",
                name: "keywords",
                label: "Keywords",
              },
              {
                type: "string",
                name: "ogTitle",
                label: "OG Title",
              },
              {
                type: "string",
                name: "ogDescription",
                label: "OG Description",
              },
              {
                type: "string",
                name: "ogImage",
                label: "OG Image",
              },
              {
                type: "string",
                name: "canonicalUrl",
                label: "Canonical URL",
              },
            ],
          },
          {
            type: "string",
            name: "html",
            label: "Page HTML",
            required: true,
            ui: {
              component: "textarea",
            },
          },
        ],
      },
      {
        name: "posts",
        label: "Blog Posts",
        path: "content/posts",
        format: "mdx",
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true,
          },
          {
            type: "string",
            name: "slug",
            label: "Slug",
            required: true,
          },
          {
            type: "datetime",
            name: "publishedAt",
            label: "Published At",
            required: true,
          },
          {
            type: "string",
            name: "excerpt",
            label: "Excerpt",
            required: true,
          },
          {
            type: "image",
            name: "coverImage",
            label: "Cover Image",
          },
          {
            type: "string",
            name: "tags",
            label: "Tags",
            list: true,
          },
          {
            type: "rich-text",
            name: "body",
            label: "Body",
            isBody: true,
            required: true,
          },
        ],
      },
    ],
  },
});
