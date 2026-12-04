import { defineField, defineType } from 'sanity'
import { validateExclusiveCampaignOverlap } from '../lib/campaignValidation'

export const commercialCampaign = defineType({
  name: 'commercialCampaign',
  title: 'Commercial campaign',
  type: 'document',
  groups: [
    { name: 'setup', title: 'Campaign setup', default: true },
    { name: 'targeting', title: 'Targeting' },
    { name: 'schedule', title: 'Schedule & approval' },
    { name: 'creative', title: 'Creative' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal campaign name',
      type: 'string',
      group: 'setup',
      description: 'For your team only. Example: Markets Guide – Harbour Centre Q1.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'campaignId',
      title: 'Campaign ID',
      type: 'slug',
      group: 'setup',
      description: 'Stable public identifier for analytics. Do not change after a campaign goes live.',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'advertiser',
      title: 'Advertiser',
      type: 'reference',
      group: 'setup',
      to: [{ type: 'advertiser' }],
      description: 'Choose the business record first. Create advertisers under Commercial → Advertisers.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'campaignType',
      title: 'Campaign type',
      type: 'string',
      group: 'setup',
      options: {
        list: [
          { title: 'Guide sponsorship', value: 'guide-sponsorship' },
          { title: 'Category sponsorship', value: 'category-sponsorship' },
          { title: 'Sponsored article', value: 'sponsored-article' },
          { title: 'Getaways partnership', value: 'getaways-partnership' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'placementType',
      title: 'Placement type',
      type: 'string',
      group: 'setup',
      description: 'How the campaign should appear on the site.',
      options: {
        list: [
          { title: 'Presenting partner (guide)', value: 'presenting-partner' },
          { title: 'Category sponsor', value: 'category-sponsor' },
          { title: 'Sponsored article disclosure', value: 'sponsored-article' },
          { title: 'Getaways partnership', value: 'getaways-partnership' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'targetArticles',
      title: 'Target articles or guides',
      type: 'array',
      group: 'targeting',
      of: [{ type: 'reference', to: [{ type: 'post' }] }],
      description:
        'Used for guide sponsorships, sponsored articles and Getaways partnerships. Overlapping exclusive campaigns on the same article are blocked.',
      hidden: ({ document }) => document?.campaignType === 'category-sponsorship',
      validation: (Rule) =>
        Rule.custom(async (_value, context) => validateExclusiveCampaignOverlap(context)),
    }),
    defineField({
      name: 'targetCategory',
      title: 'Target category',
      type: 'reference',
      group: 'targeting',
      to: [{ type: 'category' }],
      description:
        'Used for category sponsorships. One exclusive approved sponsor per category at a time. Overlaps are flagged in Studio.',
      hidden: ({ document }) => document?.campaignType !== 'category-sponsorship',
      validation: (Rule) =>
        Rule.custom(async (_value, context) => {
          const campaignType = (context.document as { campaignType?: string } | undefined)?.campaignType
          if (campaignType === 'category-sponsorship' && !_value) {
            return 'Choose a category for this sponsorship'
          }
          return validateExclusiveCampaignOverlap(context)
        }),
    }),
    defineField({
      name: 'startsAt',
      title: 'Start date and time',
      type: 'datetime',
      group: 'schedule',
      description: 'Australia/Sydney editorial timezone. Required for public display.',
      validation: (Rule) =>
        Rule.required().custom(async (_value, context) => validateExclusiveCampaignOverlap(context)),
    }),
    defineField({
      name: 'endsAt',
      title: 'End date and time',
      type: 'datetime',
      group: 'schedule',
      description: 'Australia/Sydney editorial timezone. The placement disappears after this time.',
      validation: (Rule) =>
        Rule.required().custom(async (endsAt, context) => {
          const startsAt = (context.document as { startsAt?: string } | undefined)?.startsAt
          if (!endsAt || !startsAt) return true
          if (Date.parse(String(endsAt)) < Date.parse(startsAt)) {
            return 'End date must be after the start date'
          }
          return validateExclusiveCampaignOverlap(context)
        }),
    }),
    defineField({
      name: 'approvalStatus',
      title: 'Approval status',
      type: 'string',
      group: 'schedule',
      initialValue: 'draft',
      description: 'Draft and completed campaigns never appear on the website.',
      options: {
        list: [
          { title: 'Draft', value: 'draft' },
          { title: 'Approved', value: 'approved' },
          { title: 'Completed', value: 'completed' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'paused',
      title: 'Paused',
      type: 'boolean',
      group: 'schedule',
      initialValue: false,
      description: 'Manually hide this campaign without changing its dates.',
    }),
    defineField({
      name: 'headline',
      title: 'Campaign headline',
      type: 'string',
      group: 'creative',
      description: 'Optional. Overrides the default “Presented in partnership with” line.',
    }),
    defineField({
      name: 'promotionalDescription',
      title: 'Promotional description',
      type: 'text',
      group: 'creative',
      rows: 3,
    }),
    defineField({
      name: 'creative',
      title: 'Campaign creative',
      type: 'image',
      group: 'creative',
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
      name: 'ctaLabel',
      title: 'CTA label',
      type: 'string',
      group: 'creative',
      initialValue: 'Explore more',
    }),
    defineField({
      name: 'ctaUrl',
      title: 'CTA destination',
      type: 'url',
      group: 'creative',
      validation: (Rule) =>
        Rule.uri({
          allowRelative: true,
          scheme: ['http', 'https', 'mailto', 'tel'],
        }),
    }),
    defineField({
      name: 'internalNotes',
      title: 'Internal notes',
      type: 'text',
      group: 'setup',
      rows: 4,
      description: 'Not shown publicly.',
    }),
  ],
  orderings: [
    {
      title: 'Start date, newest',
      name: 'startsAtDesc',
      by: [{ field: 'startsAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      advertiser: 'advertiser.name',
      type: 'campaignType',
      status: 'approvalStatus',
      paused: 'paused',
      media: 'creative',
    },
    prepare({ title, advertiser, type, status, paused, media }) {
      const bits = [advertiser, type, status, paused ? 'Paused' : null].filter(Boolean)
      return {
        title,
        subtitle: bits.join(' · '),
        media,
      }
    },
  },
})
