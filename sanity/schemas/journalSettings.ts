import { defineArrayMember, defineField, defineType } from 'sanity'

export const journalSettings = defineType({
  name: 'journalSettings',
  title: 'Journal settings',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      initialValue: 'Journal settings',
      hidden: true,
    }),
    defineField({
      name: 'introHeading',
      title: 'Introduction heading',
      type: 'string',
      initialValue: 'The Journal',
    }),
    defineField({
      name: 'introCopy',
      title: 'Introduction copy',
      type: 'text',
      rows: 3,
      initialValue:
        'Your guide to discovering more of Newcastle. From places to eat and things to do, to local stories and guides worth keeping.',
    }),
    defineField({
      name: 'leadFeatured',
      title: 'Lead featured article',
      type: 'reference',
      to: [{ type: 'post' }],
      description: 'Shown as the primary featured story on /journal. Leave empty to use a recent article.',
      options: {
        filter: 'coalesce(section, "journal") == "journal"',
      },
    }),
    defineField({
      name: 'secondaryFeatured',
      title: 'Secondary featured articles',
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
      validation: (Rule) => Rule.max(2),
    }),
    defineField({
      name: 'essentialGuides',
      title: 'Essential Newcastle guides',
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
      description: 'Order controls display. Prefer evergreen guides that remain useful regardless of publication date.',
    }),
    defineField({
      name: 'seasonalGuides',
      title: 'Seasonal promotions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'seasonalPromotion',
          fields: [
            defineField({
              name: 'article',
              title: 'Guide or article',
              type: 'reference',
              to: [{ type: 'post' }],
              options: {
                filter: 'coalesce(section, "journal") == "journal"',
              },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Optional label',
              type: 'string',
              description: 'Example: Summer in Newcastle',
            }),
            defineField({
              name: 'startsAt',
              title: 'Promotion starts',
              type: 'datetime',
            }),
            defineField({
              name: 'endsAt',
              title: 'Promotion ends',
              type: 'datetime',
            }),
          ],
          preview: {
            select: {
              title: 'article.title',
              label: 'label',
            },
            prepare({ title, label }) {
              return {
                title: title || 'Seasonal guide',
                subtitle: label || 'Seasonal promotion',
              }
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'commercialCtaHeading',
      title: 'Commercial CTA heading',
      type: 'string',
      initialValue: 'Connect with Newcastle locals',
    }),
    defineField({
      name: 'commercialCtaCopy',
      title: 'Commercial CTA copy',
      type: 'text',
      rows: 3,
      initialValue:
        'Partner with Newcastle Digest through sponsored features, local guide sponsorships and editorial campaigns.',
    }),
    defineField({
      name: 'commercialCtaLabel',
      title: 'Commercial CTA label',
      type: 'string',
      initialValue: 'Explore guide sponsorships',
    }),
    defineField({
      name: 'commercialCtaHref',
      title: 'Commercial CTA link',
      type: 'string',
      initialValue: '/work?product=guide-sponsorship#guide-sponsorships',
      description:
        'Defaults to Guide Sponsorship on /work. Falls back to /work if left blank.',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Journal settings',
      }
    },
  },
})
