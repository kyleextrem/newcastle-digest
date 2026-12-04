import { advertiser } from './advertiser'
import { author } from './author'
import { category } from './category'
import { commercialCampaign } from './commercialCampaign'
import { destination } from './destination'
import { getawaysSettings } from './getawaysSettings'
import { journalSettings } from './journalSettings'
import { post } from './post'

export const schemaTypes = [
  post,
  category,
  author,
  destination,
  advertiser,
  commercialCampaign,
  journalSettings,
  getawaysSettings,
]
