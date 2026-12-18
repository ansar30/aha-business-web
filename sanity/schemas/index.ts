import { defineType, defineField } from "sanity";
import { services } from "../../lib/content";

const slug = defineField({
  name: "slug",
  type: "slug",
  options: { source: "title", maxLength: 80 },
  validation: (rule) =>
    rule
      .required()
      .custom(
        (value) =>
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value?.current || "") ||
          "Use lowercase URL words",
      ),
});
const title = defineField({
  name: "title",
  type: "string",
  validation: (rule) => rule.required(),
});
const text = (name: string, label?: string) =>
  defineField({ name, title: label, type: "text", rows: 4 });
const approved = defineField({
  name: "approved",
  type: "boolean",
  initialValue: false,
  description: "Enable only after the business owner approves publication.",
});
const image = defineField({
  name: "image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
});
const faq = defineField({
  name: "faqs",
  type: "array",
  of: [
    {
      type: "object",
      fields: [
        defineField({ name: "question", type: "string" }),
        text("answer"),
      ],
    },
  ],
});

export const schemaTypes = [
  defineType({
    name: "siteSettings",
    type: "document",
    title: "Site settings",
    fields: [
      defineField({
        name: "businessName",
        type: "string",
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: "shortName",
        type: "string",
        validation: (rule) => rule.required(),
      }),
      text("privacyText", "Privacy policy"),
      text("termsText", "Terms and conditions"),
      defineField({
        name: "legalApproved",
        type: "boolean",
        initialValue: false,
        description:
          "Confirm owner approval of both legal documents before release.",
      }),
      defineField({
        name: "phone",
        type: "string",
        description: "International format, including country code",
      }),
      defineField({
        name: "whatsapp",
        type: "string",
        description: "International digits, including country code",
      }),
      text("description"),
    ],
  }),
  defineType({
    name: "service",
    type: "document",
    fields: [
      title,
      slug,
      defineField({ name: "shortTitle", type: "string" }),
      text("summary"),
      text("description"),
      defineField({ name: "scope", type: "array", of: [{ type: "string" }] }),
      image,
      faq,
    ],
    validation: (rule) =>
      rule.custom((doc) => {
        const current = (doc?.slug as { current?: string } | undefined)
          ?.current;
        return (
          !current ||
          services.some((s) => s.slug === current) ||
          "Use an approved service identifier from lib/content.ts"
        );
      }),
  }),
  defineType({
    name: "location",
    type: "document",
    fields: [title, slug, text("description"), approved],
  }),
  defineType({
    name: "serviceLocation",
    type: "document",
    fields: [
      defineField({
        name: "service",
        type: "reference",
        to: [{ type: "service" }],
      }),
      defineField({
        name: "location",
        type: "reference",
        to: [{ type: "location" }],
      }),
      text("description"),
      approved,
    ],
  }),
  defineType({
    name: "testimonial",
    type: "document",
    fields: [
      text("quote"),
      defineField({
        name: "displayName",
        type: "string",
        description: "Only an approved public name",
      }),
      approved,
    ],
  }),
  defineType({
    name: "project",
    type: "document",
    fields: [title, slug, text("description"), image, approved],
  }),
  defineType({
    name: "faq",
    type: "document",
    fields: [
      defineField({
        name: "question",
        type: "string",
        validation: (rule) => rule.required(),
      }),
      text("answer"),
    ],
  }),
  defineType({
    name: "blogPost",
    type: "document",
    fields: [title, slug, text("description"), text("body"), approved],
  }),
  defineType({
    name: "pricingItem",
    type: "document",
    fields: [
      title,
      defineField({
        name: "amount",
        type: "number",
        validation: (rule) => rule.min(0),
      }),
      defineField({
        name: "priceType",
        type: "string",
        options: { list: ["starting", "fixed"] },
      }),
      text("description"),
      approved,
    ],
  }),
];
