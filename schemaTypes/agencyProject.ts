import {defineField, defineType} from 'sanity'

export const CURRENCY_OPTIONS = [
  {title: 'US Dollar (USD $)', value: 'USD'},
  {title: 'Bangladeshi Taka (BDT ৳)', value: 'BDT'},
]

export const PROJECT_STATUS_OPTIONS = [
  {title: 'Lead', value: 'lead'},
  {title: 'Quotation Sent', value: 'quotation-sent'},
  {title: 'In Progress', value: 'in-progress'},
  {title: 'On Hold', value: 'on-hold'},
  {title: 'Completed', value: 'completed'},
  {title: 'Cancelled', value: 'cancelled'},
]

export const PROJECT_TYPE_OPTIONS = [
  {title: 'Website Development', value: 'website'},
  {title: 'Mobile Application', value: 'mobile-app'},
  {title: 'SaaS Platform', value: 'saas'},
  {title: 'Custom Software', value: 'custom-software'},
  {title: 'Maintenance', value: 'maintenance'},
  {title: 'WordPress Development', value: 'wordpress'},
  {title: 'E-commerce Development', value: 'ecommerce'},
  {title: 'UI/UX Design', value: 'ui-ux'},
  {title: 'Logo Design', value: 'logo-design'},
  {title: 'API Development', value: 'api-development'},
  {title: 'AI / Machine Learning', value: 'ai-ml'},
  {title: 'DevOps / Cloud Services', value: 'devops-cloud'},
  {title: 'QDMS – One-Time License Fee', value: 'qdms-license'},
  {title: 'QDMS – Monthly Subscription Plan', value: 'qdms-subscription'},
  {title: 'Other', value: 'other'},
]

export const PRIORITY_OPTIONS = [
  {title: 'Low', value: 'low'},
  {title: 'Medium', value: 'medium'},
  {title: 'High', value: 'high'},
  {title: 'Urgent', value: 'urgent'},
]

/**
 * Agency projects are private business records. They intentionally use a
 * different document type from the public `project` case studies so private
 * client and financial data can never leak into public website queries.
 */
export default defineType({
  name: 'agencyProject',
  title: 'Agency project',
  type: 'document',
  groups: [
    {name: 'overview', title: 'Overview', default: true},
    {name: 'client', title: 'Client'},
    {name: 'timeline', title: 'Timeline'},
    {name: 'finance', title: 'Contract'},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Project name',
      type: 'string',
      group: 'overview',
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: 'projectId',
      title: 'Project ID',
      type: 'string',
      group: 'overview',
      readOnly: true,
      description: 'Generated automatically by the dashboard. Never edit this value.',
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: 'description',
      title: 'Project description',
      type: 'text',
      rows: 4,
      group: 'overview',
      validation: (Rule) => Rule.max(4000),
    }),
    defineField({
      name: 'projectTypes',
      title: 'Services',
      type: 'array',
      of: [{type: 'string', options: {list: PROJECT_TYPE_OPTIONS}}],
      group: 'overview',
      description:
        'Every service included in this contract. Select one or more.',
      initialValue: ['website'],
      validation: (Rule) => Rule.required().min(1).unique(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'overview',
      options: {list: PROJECT_STATUS_OPTIONS, layout: 'radio'},
      initialValue: 'lead',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'string',
      group: 'overview',
      options: {list: PRIORITY_OPTIONS},
      description: 'Optional. Use for internal delivery triage.',
    }),
    defineField({
      name: 'client',
      title: 'Client record',
      type: 'reference',
      to: [{type: 'agencyClient'}],
      group: 'client',
      readOnly: true,
      description:
        'Linked automatically from the client email. Edit client details from the Clients section.',
    }),
    defineField({
      name: 'clientName',
      title: 'Client name',
      type: 'string',
      group: 'client',
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: 'clientEmail',
      title: 'Client email',
      type: 'string',
      group: 'client',
      validation: (Rule) =>
        Rule.required()
          .email()
          .max(200),
    }),
    defineField({
      name: 'clientCompany',
      title: 'Client company name',
      type: 'string',
      group: 'client',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'startDate',
      title: 'Start date',
      type: 'date',
      group: 'timeline',
    }),
    defineField({
      name: 'expectedDeliveryDate',
      title: 'Expected delivery date',
      type: 'date',
      group: 'timeline',
    }),
    defineField({
      name: 'actualCompletionDate',
      title: 'Actual completion date',
      type: 'date',
      group: 'timeline',
    }),
    defineField({
      name: 'contractValue',
      title: 'Contract value',
      type: 'number',
      group: 'finance',
      description:
        'The total agreed project value. Payments received and the outstanding balance are calculated from linked income records and cannot be edited.',
      validation: (Rule) => Rule.required().min(0).precision(2),
    }),
    defineField({
      name: 'currency',
      title: 'Currency',
      type: 'string',
      group: 'finance',
      options: {list: CURRENCY_OPTIONS, layout: 'radio'},
      initialValue: 'USD',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'notes',
      title: 'Internal notes',
      type: 'text',
      rows: 6,
      group: 'internal',
      description: 'Private project notes. Never shown on invoices or public pages.',
    }),
    defineField({
      name: 'contractNotes',
      title: 'Contract notes',
      type: 'text',
      rows: 6,
      group: 'finance',
      description:
        'Contract-specific information such as payment terms and agreement conditions. Private; never shown on invoices or public pages.',
      validation: (Rule) => Rule.max(4000),
    }),
    defineField({
      name: 'contractDocument',
      title: 'Contract document',
      type: 'file',
      group: 'finance',
      options: {accept: 'application/pdf'},
      description:
        'Optional PDF contract. Stored privately in the dashboard dataset and only available to signed-in administrators.',
    }),
    defineField({
      name: 'statusUpdatedAt',
      title: 'Status updated at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
      description: 'Set automatically when the project status changes.',
    }),
    defineField({
      name: 'archivedAt',
      title: 'Archived at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
      description:
        'Archived projects are hidden from active lists but keep every linked financial record.',
    }),
    defineField({
      name: 'createdAt',
      title: 'Created at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'newestFirst',
      by: [{field: 'createdAt', direction: 'desc'}],
    },
    {
      title: 'Contract value (high to low)',
      name: 'valueDesc',
      by: [{field: 'contractValue', direction: 'desc'}],
    },
    {
      title: 'Expected delivery',
      name: 'deliveryAsc',
      by: [{field: 'expectedDeliveryDate', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      projectId: 'projectId',
      client: 'clientName',
      status: 'status',
      currency: 'currency',
      contractValue: 'contractValue',
      archivedAt: 'archivedAt',
    },
    prepare({title, projectId, client, status, currency, contractValue, archivedAt}) {
      const value =
        typeof contractValue === 'number'
          ? `${currency === 'BDT' ? '৳' : '$'}${contractValue.toLocaleString('en-US')}`
          : ''
      return {
        title: archivedAt ? `${title} — Archived` : title,
        subtitle: [projectId, client, status, value].filter(Boolean).join(' · '),
      }
    },
  },
})
