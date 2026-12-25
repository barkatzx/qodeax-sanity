import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {dashboardSchemaTypes, schemaTypes} from './schemaTypes'

const projectId = process.env.SANITY_STUDIO_PROJECTID || 'default-project-id'
const dataset = process.env.SANITY_STUDIO_DATASET || 'default-dataset'
const dashboardProjectId =
  process.env.SANITY_STUDIO_DASHBOARD_PROJECTID || projectId
const dashboardDataset =
  process.env.SANITY_STUDIO_DASHBOARD_DATASET || 'production'

const siteConfig = defineConfig({
  name: 'site',
  title: 'Qodeax Studio',
  basePath: '/site',

  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Qodeax content')
          .items([
            S.listItem()
              .title('Case studies')
              .child(S.documentTypeList('project').title('Case studies')),
            S.divider(),
            S.listItem()
              .title('Journal')
              .child(S.documentTypeList('post').title('Journal articles')),
            S.listItem()
              .title('Authors')
              .child(S.documentTypeList('author').title('Authors')),
            S.listItem()
              .title('Categories')
              .child(S.documentTypeList('category').title('Categories')),
            S.divider(),
            S.listItem()
              .title('Careers')
              .child(S.documentTypeList('careers').title('Job postings')),
            S.listItem()
              .title('Job applications')
              .child(S.documentTypeList('jobApplication').title('Job applications')),
            S.divider(),
            S.listItem()
              .title('Technologies')
              .child(S.documentTypeList('technology').title('Technology references')),
            S.listItem()
              .title('Team')
              .child(S.documentTypeList('team').title('Team members')),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})

/**
 * The agency dashboard reads and writes a separate private dataset so client
 * and financial records are never included in the public website dataset.
 * This workspace is optional for day-to-day dashboard use; the dashboard UI
 * is the primary interface.
 */
const dashboardConfig = defineConfig({
  name: 'dashboard',
  title: 'Qodeax Dashboard',
  basePath: '/dashboard',

  projectId: dashboardProjectId,
  dataset: dashboardDataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Agency records')
          .items([
            S.listItem()
              .title('Projects')
              .child(S.documentTypeList('agencyProject').title('Agency projects')),
            S.listItem()
              .title('Clients')
              .child(S.documentTypeList('agencyClient').title('Clients')),
            S.listItem()
              .title('Client follow-ups')
              .child(
                S.documentTypeList('agencyFollowUp').title('Client follow-ups'),
              ),
            S.divider(),
            S.listItem()
              .title('Income')
              .child(S.documentTypeList('income').title('Income records')),
            S.listItem()
              .title('Expenses')
              .child(S.documentTypeList('expense').title('Expense records')),
            S.divider(),
            S.listItem()
              .title('Settings')
              .child(
                S.document()
                  .schemaType('agencySettings')
                  .documentId('agencySettings'),
              ),
            S.divider(),
            S.listItem()
              .title('Users')
              .child(S.documentTypeList('agencyUser').title('Dashboard users')),
            S.listItem()
              .title('Sessions')
              .child(S.documentTypeList('agencySession').title('Active sessions')),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: dashboardSchemaTypes,
  },
})

export default [siteConfig, dashboardConfig]
