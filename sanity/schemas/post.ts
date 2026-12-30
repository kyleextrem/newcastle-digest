import { defineArrayMember, defineField, defineType } from 'sanity'
import {
  BUDGET_RANGE_OPTIONS,
  CONTENT_KIND_OPTIONS,
  DURATION_BUCKET_OPTIONS,
  REGION_OPTIONS,
  SECTION_OPTIONS,
  TRIP_TYPE_OPTIONS,
  VISIT_STATUS_OPTIONS,
} from '../../lib/editorial-enums'
import { directoryBusinessMember } from './directoryBusiness'

const isGetaways = (document?: Record<string, unknown> | null) => document?.section === 'getaways'
const isJournal = (document?: Record<string, unknown> | null) => !isGetaways(document)

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  groups: [
    { name: 'editorial', title: 'Editorial', default: true },
    { name: 'travel', title: 'Travel' },
    { name: 'commercial', title: 'Commercial' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'editorial',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'editorial',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'section',
      title: 'Section',
      type: 'string',
      group: 'editorial',
      description: 'Journal is the default. Leave this blank on existing Newcastle Digest stories. Choose Getaways for travel stories.',
      initialValue: 'journal',
      options: {
        list: [...SECTION_OPTIONS],
        layout: 'radio',
      },
      validation: (Rule) =>
        Rule.custom((value) => {
          if (value == null || value === '') return true
          if (value === 'journal' || value === 'getaways') return true
          return 'Choose Journal or Getaways'
        }),
    }),
    defineField({
      name: 'contentKind',
      title: 'Content classification',
      type: 'string',
      group: 'editorial',
      description: 'Works alongside category. Guides keep evergreen update dates; sponsored features keep a permanent disclosure.',
      initialValue: 'editorial',
      options: {
        list: [...CONTENT_KIND_OPTIONS],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      group: 'editorial',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'discoveryExpiresAt',
      title: 'Discovery expiry',
      type: 'datetime',
      group: 'editorial',
      description:
        'Seasonal Journal and Getaways guides drop out of Getaways recommendations after this date. Leave empty for evergreen guides.',
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last substantive update',
      type: 'datetime',
      group: 'editorial',
      description:
        'Editorial update date for the website and sitemap. Set whenever a guide or getaway is meaningfully revised. Prefer this over changing publishedAt. Sitemap lastmod uses coalesce(updatedAt, _updatedAt, publishedAt).',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      group: 'editorial',
      to: [{ type: 'category' }],
      hidden: ({ document }) => isGetaways(document),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const section = (context.document as { section?: string } | undefined)?.section
          if (section === 'getaways') return true
          return value ? true : 'Category is required for Journal posts'
        }),
    }),
    defineField({
      name: 'categories',
      title: 'Legacy categories',
      type: 'array',
      group: 'editorial',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
      description:
        'Deprecated multi-category field retained so existing documents stay valid. Use the single Category field for new editorial work. Do not edit this list.',
      readOnly: true,
      hidden: ({ value }) => !value || (Array.isArray(value) && value.length === 0),
    }),
    defineField({
      name: 'destination',
      title: 'Destination',
      type: 'reference',
      group: 'travel',
      to: [{ type: 'destination' }],
      description: 'Where this getaway goes. Create a destination only when a story needs it.',
      hidden: ({ document }) => isJournal(document),
    }),
    defineField({
      name: 'tripType',
      title: 'Trip type',
      type: 'string',
      group: 'travel',
      description:
        'Optional. Canonical weekend value is weekend-escapes (not weekend-trips). Legacy weekend-trips values still render on the site.',
      hidden: ({ document }) => isJournal(document),
      options: {
        list: [...TRIP_TYPE_OPTIONS],
      },
    }),
    defineField({
      name: 'travel',
      title: 'Travel summary',
      type: 'object',
      group: 'travel',
      description: 'Optional. Only fill fields that are meaningful for this article. Leave blank on broad multi-destination guides.',
      hidden: ({ document }) => isJournal(document),
      fields: [
        defineField({
          name: 'destinationName',
          title: 'Destination name',
          type: 'string',
          description: 'Optional override when the linked destination title is not enough.',
        }),
        defineField({
          name: 'region',
          title: 'Region',
          type: 'string',
          options: {
            list: [...REGION_OPTIONS],
          },
        }),
        defineField({
          name: 'driveTimeFromNewcastle',
          title: 'Approximate drive from Newcastle',
          type: 'string',
          description: 'Example: Approximately one hour. Only use verified times.',
        }),
        defineField({
          name: 'driveMinutes',
          title: 'Drive time (minutes)',
          type: 'number',
          description:
            'Numeric minutes from Newcastle for Getaway Finder filters. Prefer this over parsing the display label.',
          validation: (Rule) => Rule.min(1).max(720).integer(),
        }),
        defineField({
          name: 'recommendedDuration',
          title: 'Recommended duration',
          type: 'string',
          description: 'Example: Two nights',
        }),
        defineField({
          name: 'durationBucket',
          title: 'Duration bucket',
          type: 'string',
          description: 'Structured length for Getaway Finder. Day trip, weekend or extended.',
          options: {
            list: [...DURATION_BUCKET_OPTIONS],
          },
        }),
        defineField({
          name: 'suitableFor',
          title: 'Suitable for',
          type: 'string',
          description: 'Example: Couples and food lovers',
        }),
        defineField({
          name: 'indicativeBudget',
          title: 'Indicative accommodation budget',
          type: 'string',
        }),
        defineField({
          name: 'budgetRange',
          title: 'Budget range',
          type: 'string',
          description: 'Structured band for future discovery filters. Optional.',
          options: {
            list: [...BUDGET_RANGE_OPTIONS],
          },
        }),
        defineField({
          name: 'petFriendly',
          title: 'Pet friendly',
          type: 'boolean',
          description: 'Reserved for future Getaway Finder filters.',
        }),
        defineField({
          name: 'priceVerifiedAt',
          title: 'Price verified on',
          type: 'date',
        }),
        defineField({
          name: 'officialWebsite',
          title: 'Official website',
          type: 'url',
          validation: (Rule) =>
            Rule.uri({
              allowRelative: false,
              scheme: ['http', 'https'],
            }),
        }),
        defineField({
          name: 'bookingUrl',
          title: 'Booking or referral URL',
          type: 'url',
          validation: (Rule) =>
            Rule.uri({
              allowRelative: false,
              scheme: ['http', 'https'],
            }),
        }),
        defineField({
          name: 'bookingLabel',
          title: 'Booking link label',
          type: 'string',
          description: 'Example: Explore the accommodation',
        }),
        defineField({
          name: 'commercialReferral',
          title: 'Commercial referral / affiliate',
          type: 'boolean',
          initialValue: false,
          description:
            'Turn on when the booking or website link is part of a paid or affiliate relationship. Adds rel="sponsored", shows an affiliate disclosure, and tracks clicks as affiliate rather than direct.',
        }),
      ],
    }),
    defineField({
      name: 'visitStatus',
      title: 'Visit or experience status',
      type: 'string',
      group: 'travel',
      hidden: ({ document }) => isJournal(document),
      options: {
        list: [...VISIT_STATUS_OPTIONS],
      },
      description: 'Maintains editorial credibility. Do not imply a personal visit when there was not one.',
    }),
    defineField({
      name: 'visitDisclosure',
      title: 'Visit disclosure',
      type: 'text',
      rows: 2,
      group: 'travel',
      hidden: ({ document }) => isJournal(document),
      description: 'Optional custom disclosure. Shown near the travel summary when provided.',
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      group: 'editorial',
      to: [{ type: 'author' }],
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      group: 'editorial',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      group: 'editorial',
      rows: 3,
      validation: (Rule) => Rule.required().max(200),
    }),
    defineField({
      name: 'standfirst',
      title: 'Standfirst',
      type: 'text',
      group: 'editorial',
      rows: 3,
      description: 'Optional editorial introduction shown under the title. Falls back to the excerpt when empty.',
    }),
    defineField({
      name: 'isEvergreenGuide',
      title: 'Evergreen guide',
      type: 'boolean',
      group: 'editorial',
      initialValue: false,
      description: 'Marks a guide that should stay prominent regardless of publication date.',
      hidden: ({ document }) => isGetaways(document),
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Related articles',
      type: 'array',
      group: 'editorial',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'post' }],
        }),
      ],
      validation: (Rule) => Rule.max(6),
      description: 'Manual related content. Falls back to category or destination matches when empty.',
    }),
    defineField({
      name: 'directoryBusinesses',
      title: 'Directory businesses',
      type: 'array',
      group: 'editorial',
      of: [directoryBusinessMember],
      validation: (Rule) => Rule.max(3),
      description:
        'Optional. Add a Directory profile only when this article is about that business and editorial has approved the link. Leave empty to show nothing. Do not add unrelated businesses.',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      group: 'editorial',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'H2', value: 'h2' },
            { title: 'H3', value: 'h3' },
            { title: 'H4', value: 'h4' },
            { title: 'Quote', value: 'blockquote' },
          ],
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  {
                    name: 'href',
                    type: 'url',
                    title: 'URL',
                    validation: (Rule) =>
                      Rule.uri({
                        allowRelative: true,
                        scheme: ['http', 'https', 'mailto', 'tel'],
                      }),
                  },
                  {
                    name: 'isSponsored',
                    type: 'boolean',
                    title: 'Sponsored or affiliate link',
                    description:
                      'Adds rel="sponsored" for paid, affiliate or referral outbound links. Leave off for ordinary editorial links.',
                    initialValue: false,
                  },
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        }),
        defineArrayMember({
          name: 'mapEmbed',
          title: 'Map Embed',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              description: 'Optional title for the map (used as iframe title for accessibility)',
            }),
            defineField({
              name: 'query',
              title: 'Query',
              type: 'string',
              description: 'Cafe name + address to search for on Google Maps',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: 'title',
              query: 'query',
            },
            prepare({ title, query }) {
              return {
                title: title || 'Map Embed',
                subtitle: query || 'No query set',
              }
            },
          },
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isPaidContent',
      title: 'Published as paid content',
      type: 'boolean',
      group: 'commercial',
      initialValue: false,
      description:
        'Permanent disclosure for articles originally published as a paid feature. Remains after any campaign expires. Do not use for independently written sponsored guides.',
    }),
    defineField({
      name: 'paidContentLabel',
      title: 'Paid content label',
      type: 'string',
      group: 'commercial',
      initialValue: 'Sponsored',
      hidden: ({ document }) => !document?.isPaidContent,
      description: 'Shown near the title. Example: Sponsored, Paid partnership.',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      group: 'seo',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO Description',
      type: 'string',
      group: 'seo',
    }),
  ],
  orderings: [
    {
      title: 'Published Date, New',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
    {
      title: 'Updated Date, New',
      name: 'updatedAtDesc',
      by: [{ field: 'updatedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'coverImage',
      section: 'section',
      contentKind: 'contentKind',
    },
    prepare({ title, author, media, section, contentKind }) {
      const sectionLabel = section === 'getaways' ? 'Getaways' : 'Journal'
      const kindLabel =
        contentKind === 'guide'
          ? 'Guide'
          : contentKind === 'review'
            ? 'Review'
            : contentKind === 'sponsored-feature'
              ? 'Sponsored'
              : null
      const byline = author ? `by ${author}` : ''
      return {
        title,
        subtitle: [sectionLabel, kindLabel, byline].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
