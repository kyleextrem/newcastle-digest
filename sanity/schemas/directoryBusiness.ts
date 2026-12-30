import { defineArrayMember, defineField } from 'sanity';

export const directoryBusinessMember = defineArrayMember({
  name: 'directoryBusiness',
  title: 'Directory business',
  type: 'object',
  fields: [
    defineField({
      name: 'name',
      title: 'Business name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      description: 'Example: Cafés',
    }),
    defineField({
      name: 'suburb',
      title: 'Suburb',
      type: 'string',
      description: 'Example: Cooks Hill',
    }),
    defineField({
      name: 'profileUrl',
      title: 'Directory profile URL',
      type: 'url',
      description:
        'Use the live Directory profile, for example https://directory.newcastledigest.com/business/autumn-rooms. Add a business only when this article is about it and editorial has approved the link.',
      validation: (Rule) =>
        Rule.required()
          .uri({
            allowRelative: false,
            scheme: ['https'],
          })
          .custom((value) => {
            if (!value) return true;
            try {
              const url = new URL(value);
              if (
                url.hostname === 'directory.newcastledigest.com' &&
                /^\/business\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/i.test(url.pathname)
              ) {
                return true;
              }
            } catch {
              return 'Use a live Directory business profile URL';
            }
            return 'Use a live Directory business profile URL';
          }),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      category: 'category',
      suburb: 'suburb',
    },
    prepare({ title, category, suburb }) {
      return {
        title: title || 'Directory business',
        subtitle: [category, suburb].filter(Boolean).join(' · '),
      };
    },
  },
});
