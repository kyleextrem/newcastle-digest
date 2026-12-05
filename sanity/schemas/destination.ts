import { defineArrayMember, defineField, defineType } from 'sanity'
import { REGION_OPTIONS } from '../../lib/editorial-enums'

const TRANSPORT_MODE_OPTIONS = [
  { title: 'Local / stay nearby', value: 'local' },
  { title: 'Drive from Newcastle', value: 'drive' },
  { title: 'Fly from Newcastle Airport', value: 'fly' },
] as const

const FLIGHT_SERVICE_OPTIONS = [
  { title: 'Non-stop', value: 'non-stop' },
  { title: 'Via stop (same aircraft)', value: 'via-stop' },
  { title: 'Connecting', value: 'connecting' },
] as const

const FLIGHT_SCOPE_OPTIONS = [
  { title: 'Domestic', value: 'domestic' },
  { title: 'International', value: 'international' },
] as const

const ROUTE_STATUS_OPTIONS = [
  { title: 'Active', value: 'active' },
  { title: 'Upcoming', value: 'upcoming' },
  { title: 'Suspended', value: 'suspended' },
  { title: 'Discontinued', value: 'discontinued' },
] as const

export const destination = defineType({
  name: 'destination',
  title: 'Destination',
  type: 'document',
  groups: [
    { name: 'overview', title: 'Overview', default: true },
    { name: 'transport', title: 'Transport' },
    { title: 'Flight', name: 'flight' },
    { name: 'commercial', title: 'Commercial' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'overview',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'overview',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'text',
      rows: 2,
      group: 'overview',
      description: 'One or two lines for destination discovery cards.',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      group: 'overview',
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'string',
      group: 'overview',
      options: {
        list: [...REGION_OPTIONS],
      },
    }),
    defineField({
      name: 'image',
      title: 'Destination image',
      type: 'image',
      group: 'overview',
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
      name: 'transportModes',
      title: 'Transport modes',
      type: 'array',
      group: 'transport',
      of: [{ type: 'string' }],
      options: {
        list: [...TRANSPORT_MODE_OPTIONS],
        layout: 'grid',
      },
      description: 'How Newcastle locals typically reach this destination from home.',
    }),
    defineField({
      name: 'driveMinutes',
      title: 'Drive time from Newcastle (minutes)',
      type: 'number',
      group: 'transport',
      description: 'Numeric drive time for Getaway Finder filters. Example: 60.',
      validation: (Rule) => Rule.min(1).max(720).integer(),
      hidden: ({ parent }) =>
        Array.isArray(parent?.transportModes) &&
        parent.transportModes.length > 0 &&
        !parent.transportModes.includes('drive'),
    }),
    defineField({
      name: 'driveTimeLabel',
      title: 'Drive time label',
      type: 'string',
      group: 'transport',
      description: 'Display label. Example: About one hour from Newcastle.',
      hidden: ({ parent }) =>
        Array.isArray(parent?.transportModes) &&
        parent.transportModes.length > 0 &&
        !parent.transportModes.includes('drive'),
    }),
    defineField({
      name: 'departureAirport',
      title: 'Departure airport',
      type: 'string',
      group: 'flight',
      initialValue: 'NTL',
      description: 'IATA code. Defaults to Newcastle Airport (NTL).',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'destinationAirportIata',
      title: 'Destination airport (IATA)',
      type: 'string',
      group: 'flight',
      description: 'Example: DPS, MEL, SIN.',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'flightMinutes',
      title: 'Approximate outbound flight duration (minutes)',
      type: 'number',
      group: 'flight',
      validation: (Rule) => Rule.min(15).max(1440).integer(),
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'flightDurationLabel',
      title: 'Flight duration label',
      type: 'string',
      group: 'flight',
      description: 'Example: About 6 hours 15 minutes.',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'flightServiceType',
      title: 'Service type',
      type: 'string',
      group: 'flight',
      options: { list: [...FLIGHT_SERVICE_OPTIONS] },
      description: 'Singapore via Bali must be via-stop, not non-stop.',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'viaAirportIata',
      title: 'Via airport (IATA)',
      type: 'string',
      group: 'flight',
      hidden: ({ parent }) =>
        !parent?.transportModes?.includes('fly') || parent?.flightServiceType === 'non-stop',
    }),
    defineField({
      name: 'viaAirportName',
      title: 'Via airport name',
      type: 'string',
      group: 'flight',
      hidden: ({ parent }) =>
        !parent?.transportModes?.includes('fly') || parent?.flightServiceType === 'non-stop',
    }),
    defineField({
      name: 'flightScope',
      title: 'Domestic or international',
      type: 'string',
      group: 'flight',
      options: { list: [...FLIGHT_SCOPE_OPTIONS] },
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'airlines',
      title: 'Operating airlines',
      type: 'array',
      group: 'flight',
      of: [defineArrayMember({ type: 'string' })],
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'seasonal',
      title: 'Seasonal service',
      type: 'boolean',
      group: 'flight',
      initialValue: false,
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'seasonalNote',
      title: 'Seasonal note',
      type: 'text',
      rows: 2,
      group: 'flight',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly') || !parent?.seasonal,
    }),
    defineField({
      name: 'routeStatus',
      title: 'Route status',
      type: 'string',
      group: 'flight',
      options: { list: [...ROUTE_STATUS_OPTIONS] },
      initialValue: 'active',
      description: 'Suspended or discontinued routes must not appear as currently available.',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'officialSourceUrl',
      title: 'Official source URL',
      type: 'url',
      group: 'flight',
      description: 'Prefer Newcastle Airport or airline official pages.',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'flightVerifiedAt',
      title: 'Flight details last verified',
      type: 'date',
      group: 'flight',
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'featuredFlight',
      title: 'Featured on Getaways flight module',
      type: 'boolean',
      group: 'flight',
      initialValue: false,
      hidden: ({ parent }) => !parent?.transportModes?.includes('fly'),
    }),
    defineField({
      name: 'relatedGetaways',
      title: 'Related Getaways articles',
      type: 'array',
      group: 'overview',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'post' }],
          options: { filter: 'section == "getaways"' },
        }),
      ],
    }),
    defineField({
      name: 'officialWebsite',
      title: 'Official website',
      type: 'url',
      group: 'commercial',
    }),
    defineField({
      name: 'bookingUrl',
      title: 'Booking or referral URL',
      type: 'url',
      group: 'commercial',
      description: 'Only add verified affiliate or direct booking links. Leave blank if none.',
    }),
    defineField({
      name: 'bookingLabel',
      title: 'Booking link label',
      type: 'string',
      group: 'commercial',
    }),
    defineField({
      name: 'commercialReferral',
      title: 'Commercial referral / affiliate',
      type: 'boolean',
      group: 'commercial',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'image',
      iata: 'destinationAirportIata',
      status: 'routeStatus',
      modes: 'transportModes',
    },
    prepare({ title, media, iata, status, modes }) {
      const modeLabel = Array.isArray(modes) ? modes.join(', ') : ''
      return {
        title,
        media,
        subtitle: [iata, status, modeLabel].filter(Boolean).join(' · '),
      }
    },
  },
})
