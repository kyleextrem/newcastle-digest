import { defineField, defineType } from 'sanity'

export const advertiser = defineType({
  name: 'advertiser',
  title: 'Advertiser',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Business name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'website',
      title: 'Website',
      type: 'url',
      validation: (Rule) =>
        Rule.uri({
          allowRelative: false,
          scheme: ['http', 'https'],
        }),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'text',
      rows: 3,
      description: 'Optional. Used in sponsorship placements when a campaign does not supply its own copy.',
    }),
    defineField({
      name: 'hubspotCompanyId',
      title: 'HubSpot company ID',
      type: 'string',
      description: 'Optional internal reference. Not shown publicly.',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      initialValue: 'active',
      options: {
        list: [
          { title: 'Active', value: 'active' },
          { title: 'Inactive', value: 'inactive' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      media: 'logo',
      status: 'status',
    },
    prepare({ title, media, status }) {
      return {
        title,
        subtitle: status === 'inactive' ? 'Inactive' : 'Active',
        media,
      }
    },
  },
})
