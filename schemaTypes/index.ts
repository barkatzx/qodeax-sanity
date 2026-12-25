import agencyClient from './agencyClient'
import agencyFollowUp from './agencyFollowUp'
import agencyProject from './agencyProject'
import agencySession from './agencySession'
import agencySettings from './agencySettings'
import agencyUser from './agencyUser'
import author from './author'
import blockContent from './blockContent'
import careers from './careers'
import caseStudyContent from './caseStudyContent'
import category from './category'
import expense from './expense'
import income from './income'
import jobApplication from './jobApplication'
import post from './post'
import project from './project'
import seo from './seo'
import team from './team'
import technology from './technology'

/** Private business records live in the separate, private dashboard dataset. */
export const dashboardSchemaTypes = [
  agencyProject,
  agencyClient,
  agencyFollowUp,
  income,
  expense,
  agencySettings,
  agencyUser,
  agencySession,
]

export const schemaTypes = [
  post,
  author,
  category,
  blockContent,
  caseStudyContent,
  project,
  technology,
  careers,
  jobApplication,
  team,
  seo,
]
