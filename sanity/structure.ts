import type { StructureResolver } from 'sanity/structure'

const JOURNAL_SETTINGS_ID = 'journalSettings'
const GETAWAYS_SETTINGS_ID = 'getawaysSettings'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Newcastle Digest')
    .items([
      S.listItem()
        .title('Editorial')
        .child(
          S.list()
            .title('Editorial')
            .items([
              S.listItem()
                .title('All articles')
                .schemaType('post')
                .child(S.documentTypeList('post').title('All articles')),
              S.listItem()
                .title('Journal articles')
                .schemaType('post')
                .child(
                  S.documentTypeList('post')
                    .title('Journal articles')
                    .filter('coalesce(section, "journal") == "journal"'),
                ),
              S.listItem()
                .title('Guides')
                .schemaType('post')
                .child(
                  S.documentTypeList('post')
                    .title('Guides')
                    .filter('coalesce(section, "journal") == "journal" && (contentKind == "guide" || isEvergreenGuide == true || category->slug.current == "guides")'),
                ),
              S.listItem()
                .title('Getaways')
                .schemaType('post')
                .child(
                  S.documentTypeList('post')
                    .title('Getaways')
                    .filter('section == "getaways"'),
                ),
              S.divider(),
              S.documentTypeListItem('category').title('Categories'),
              S.documentTypeListItem('destination').title('Destinations'),
              S.documentTypeListItem('author').title('Authors'),
              S.divider(),
              S.listItem()
                .title('Journal settings')
                .child(
                  S.document()
                    .schemaType('journalSettings')
                    .documentId(JOURNAL_SETTINGS_ID)
                    .title('Journal settings'),
                ),
              S.listItem()
                .title('Getaways settings')
                .child(
                  S.document()
                    .schemaType('getawaysSettings')
                    .documentId(GETAWAYS_SETTINGS_ID)
                    .title('Getaways settings'),
                ),
            ]),
        ),
      S.listItem()
        .title('Commercial')
        .child(
          S.list()
            .title('Commercial')
            .items([
              S.documentTypeListItem('advertiser').title('Advertisers'),
              S.listItem()
                .title('All campaigns')
                .schemaType('commercialCampaign')
                .child(S.documentTypeList('commercialCampaign').title('All campaigns')),
              S.listItem()
                .title('Active campaigns')
                .schemaType('commercialCampaign')
                .child(
                  S.documentTypeList('commercialCampaign')
                    .title('Active campaigns')
                    .filter('approvalStatus == "approved" && paused != true && startsAt <= now() && endsAt >= now()'),
                ),
              S.listItem()
                .title('Upcoming campaigns')
                .schemaType('commercialCampaign')
                .child(
                  S.documentTypeList('commercialCampaign')
                    .title('Upcoming campaigns')
                    .filter('approvalStatus == "approved" && paused != true && startsAt > now()'),
                ),
              S.listItem()
                .title('Completed campaigns')
                .schemaType('commercialCampaign')
                .child(
                  S.documentTypeList('commercialCampaign')
                    .title('Completed campaigns')
                    .filter('approvalStatus == "completed" || endsAt < now()'),
                ),
            ]),
        ),
    ])
