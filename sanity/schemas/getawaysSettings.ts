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
      title: 'Introduction heading',
      type: 'string',
      initialValue: 'Getaways',
    }),
    defineField({
      name: 'introCopy',
      title: 'Introduction copy',
      type: 'text',
      rows: 3,
      initialValue:
        'Places worth escaping to from Newcastle. Discover unique stays, weekend escapes, day trips and destinations worth exploring, all within reach of home.',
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
