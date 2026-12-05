import { defineArrayMember, defineField, defineType } from 'sanity'

export const getawaysSettings = defineType({
  name: 'getawaysSettings',
  title: 'Getaways settings',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      initialValue: 'Getaways settings',
      hidden: true,
    }),
    defineField({
      name: 'introHeading',
      title: 'Brand heading',
      type: 'string',
      initialValue: 'Getaways',
      description: 'Hero brand word. Defaults to Getaways.',
    }),
    defineField({
      name: 'heroHeadline',
      title: 'Hero headline',
      type: 'string',
      initialValue: 'A little further from home.',
      description: 'Aspirational hero line under the brand heading.',
    }),
    defineField({
      name: 'introCopy',
      title: 'Hero supporting copy',
      type: 'text',
      rows: 3,
      initialValue:
        'Places worth escaping to from Newcastle. Discover weekend getaways, road trips, unique accommodation and regional holidays — including destinations you can reach by car or from Newcastle Airport.',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO title',
      type: 'string',
      description:
        'Search and social title for /getaways. Defaults to “Weekend Getaways & Holidays from Newcastle NSW | Newcastle Digest”.',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO description',
      type: 'text',
      rows: 3,
      description: 'Search and social description for /getaways. Leave blank to use the site default.',
    }),
    defineField({
      name: 'leadFeatured',
      title: 'Lead featured getaway',
      type: 'reference',
      to: [{ type: 'post' }],
      description: 'Shown as the primary featured story on /getaways. Leave empty to use the latest getaway.',
      options: {
        filter: 'section == "getaways"',
      },
    }),
    defineField({
      name: 'secondaryFeatured',
      title: 'Supporting featured getaways',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'post' }],
          options: {
            filter: 'section == "getaways"',
          },
        }),
      ],
      validation: (Rule) => Rule.max(2),
      description: 'Optional. Only use when enough Getaways articles are published.',
    }),
    defineField({
      name: 'localDiscoveryHeading',
      title: 'Local discovery heading',
      type: 'string',
      initialValue: 'Explore your own backyard',
      description: 'Photography-led section for curated Journal guides about Newcastle and surrounds.',
    }),
    defineField({
      name: 'localDiscoveryCopy',
      title: 'Local discovery copy',
      type: 'text',
      rows: 3,
      initialValue:
        "You don't have to go far. Rediscover Newcastle and the surrounding region with our local guides.",
    }),
    defineField({
      name: 'localDiscoveryArticles',
      title: 'Local discovery articles',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'post' }],
          options: {
            filter: 'coalesce(section, "journal") == "journal"',
          },
        }),
      ],
      validation: (Rule) => Rule.max(12),
      description:
        'Ordered Journal articles for “Explore your own backyard”. Keeps original /journal URLs and canonicals. Leave empty to use the site’s curated default local guides (only published posts).',
    }),
    defineField({
      name: 'finderJournalArticles',
      title: 'Finder-eligible Journal articles',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'post' }],
          options: {
            filter: 'coalesce(section, "journal") == "journal"',
          },
        }),
      ],
      validation: (Rule) => Rule.max(20),
      description:
        'Journal articles editors explicitly include in Getaway Finder (Stay local and nearby filters). Leave empty to reuse Local discovery articles.',
    }),
    defineField({
      name: 'commercialCtaHeading',
      title: 'Partnership CTA heading',
      type: 'string',
      initialValue: 'Give Newcastle locals somewhere to escape to.',
    }),
    defineField({
      name: 'commercialCtaCopy',
      title: 'Partnership CTA copy',
      type: 'text',
      rows: 3,
      initialValue:
        'Own an accommodation property, tourism business or experience worth travelling for? Introduce it to the Newcastle Digest community through Getaways.',
    }),
    defineField({
      name: 'commercialCtaLabel',
      title: 'Partnership CTA label',
      type: 'string',
      initialValue: 'Partner with Getaways',
    }),
    defineField({
      name: 'commercialCtaHref',
      title: 'Partnership CTA link',
      type: 'string',
      initialValue: '/work?product=getaways#getaways-advertising',
      description:
        'Defaults to Getaways advertising on /work. Falls back to /work if left blank.',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Getaways settings',
      }
    },
  },
})
