import {defineField, defineType} from 'sanity'
import {CURRENCY_OPTIONS, PRIORITY_OPTIONS, PROJECT_TYPE_OPTIONS} from './agencyProject'

export const LIFECYCLE_STATUS_OPTIONS = [
  {title: 'Onboarding', value: 'ONBOARDING'},
  {title: 'Confirmed', value: 'CONFIRMED'},
]

export const LEAD_SOURCE_OPTIONS = [
  {title: 'Referral', value: 'Referral'},
  {title: 'Website', value: 'Website'},
  {title: 'Social Media', value: 'Social Media'},
  {title: 'Cold Outreach', value: 'Cold Outreach'},
  {title: 'Email Campaign', value: 'Email Campaign'},
  {title: 'Existing Client', value: 'Existing Client'},
  {title: 'Event', value: 'Event'},
  {title: 'Direct (Offline)', value: 'Direct (Offline)'},
  {title: 'Other', value: 'Other'},
]

export const ONBOARDING_STATUS_OPTIONS = [
  {title: 'New', value: 'NEW'},
  {title: 'Contacted', value: 'CONTACTED'},
  {title: 'Interested', value: 'INTERESTED'},
  {title: 'Follow-up required', value: 'FOLLOW_UP_REQUIRED'},
  {title: 'Meeting scheduled', value: 'MEETING_SCHEDULED'},
  {title: 'Proposal sent', value: 'PROPOSAL_SENT'},
  {title: 'Negotiation', value: 'NEGOTIATION'},
  {title: 'Not interested', value: 'NOT_INTERESTED'},
  {title: 'No response', value: 'NO_RESPONSE'},
]

/**
 * A reusable private client record for agency projects and the two-stage CRM
 * workflow. Lifecycle status is separate from the onboarding relationship
 * status so conversion preserves the original pipeline information.
 */
export default defineType({
  name: 'agencyClient',
  title: 'Client',
  type: 'document',
  groups: [
    {name: 'basic', title: 'Basic information', default: true},
    {name: 'contact', title: 'Contact information'},
    {name: 'business', title: 'Business information'},
    {name: 'relationship', title: 'Relationship'},
    {name: 'confirmation', title: 'Confirmed client'},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'clientId',
      title: 'Client ID',
      type: 'string',
      group: 'internal',
      readOnly: true,
      description: 'Generated automatically by the dashboard. Never edit this value.',
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: 'name',
      title: 'Client name',
      type: 'string',
      group: 'basic',
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: 'company',
      title: 'Company',
      type: 'string',
      group: 'basic',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'avatar',
      title: 'Client avatar',
      type: 'image',
      group: 'basic',
      description:
        'Optional profile image shown next to the client in the dashboard.',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      group: 'contact',
      validation: (Rule) =>
        Rule.required()
          .email()
          .max(200),
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
      group: 'contact',
      description: 'International numbers are allowed.',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'website',
      title: 'Website',
      type: 'url',
      group: 'contact',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'socialMedia',
      title: 'Social media',
      type: 'object',
      group: 'contact',
      description: 'Optional public profiles shown on the client record.',
      fields: [
        defineField({
          name: 'facebook',
          title: 'Facebook',
          type: 'url',
        }),
        defineField({
          name: 'linkedin',
          title: 'LinkedIn',
          type: 'url',
        }),
        defineField({
          name: 'instagram',
          title: 'Instagram',
          type: 'url',
        }),
        defineField({
          name: 'twitter',
          title: 'Twitter / X',
          type: 'url',
        }),
        defineField({
          name: 'whatsapp',
          title: 'WhatsApp',
          type: 'url',
          description:
            'Use the wa.me format, for example https://wa.me/8801700000000.',
        }),
      ],
    }),
    defineField({
      name: 'contacts',
      title: 'Contact persons',
      type: 'array',
      group: 'contact',
      description:
        'Contact persons for this client. The top-level client name, email, and phone remain for existing dashboard workflows.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Full name',
              type: 'string',
              validation: (Rule) => Rule.required().max(160),
            }),
            defineField({
              name: 'jobTitle',
              title: 'Job title / designation',
              type: 'string',
              validation: (Rule) => Rule.max(160),
            }),
            defineField({
              name: 'phone',
              title: 'Phone',
              type: 'string',
              validation: (Rule) => Rule.max(60),
            }),
            defineField({
              name: 'email',
              title: 'Email',
              type: 'string',
              validation: (Rule) => Rule.email().max(200),
            }),
            defineField({
              name: 'role',
              title: 'Role',
              type: 'string',
              description: 'For example: Owner, Manager, Accounts, Decision Maker.',
              validation: (Rule) => Rule.max(120),
            }),
            defineField({
              name: 'socialMedia',
              title: 'Social media links',
              type: 'object',
              description: 'Optional public profiles for this contact person.',
              fields: [
                defineField({
                  name: 'facebook',
                  title: 'Facebook',
                  type: 'url',
                  validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
                }),
                defineField({
                  name: 'linkedin',
                  title: 'LinkedIn',
                  type: 'url',
                  validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
                }),
                defineField({
                  name: 'instagram',
                  title: 'Instagram',
                  type: 'url',
                  validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
                }),
                defineField({
                  name: 'twitter',
                  title: 'Twitter / X',
                  type: 'url',
                  validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
                }),
                defineField({
                  name: 'whatsapp',
                  title: 'WhatsApp',
                  type: 'url',
                  description:
                    'Use the wa.me format, for example https://wa.me/8801700000000.',
                  validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
                }),
              ],
            }),
            defineField({
              name: 'isPrimary',
              title: 'Primary contact',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'notes',
              title: 'Notes',
              type: 'text',
              rows: 3,
              validation: (Rule) => Rule.max(2000),
            }),
          ],
          preview: {
            select: {
              title: 'name',
              role: 'role',
              primary: 'isPrimary',
            },
            prepare({title, role, primary}) {
              return {
                title: title || 'Contact person',
                subtitle: [role, primary ? 'Primary contact' : null]
                  .filter(Boolean)
                  .join(' · '),
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.max(20),
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      group: 'business',
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: 'city',
      title: 'City / location',
      type: 'string',
      group: 'business',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'text',
      rows: 4,
      group: 'business',
      description: 'Business or billing address. Multiple lines are supported.',
      validation: (Rule) => Rule.max(1000),
    }),
    defineField({
      name: 'lifecycleStatus',
      title: 'Lifecycle status',
      type: 'string',
      group: 'relationship',
      options: {list: LIFECYCLE_STATUS_OPTIONS, layout: 'radio'},
      initialValue: 'ONBOARDING',
      description:
        'ONBOARDING clients appear in the onboarding pipeline. CONFIRMED clients appear in the confirmed client section. Convert onboarding clients from the dashboard so all data and history are preserved.',
      validation: (Rule) =>
        Rule.custom((value) =>
          value === undefined || value === 'ONBOARDING' || value === 'CONFIRMED'
            ? true
            : 'Choose a valid lifecycle status.',
        ),
    }),
    defineField({
      name: 'onboardingStatus',
      title: 'Onboarding relationship status',
      type: 'string',
      group: 'relationship',
      options: {list: ONBOARDING_STATUS_OPTIONS},
      initialValue: 'NEW',
      description: 'Kept for reference after the client is confirmed.',
    }),
    defineField({
      name: 'interestedServices',
      title: 'Interested services',
      type: 'array',
      of: [{type: 'string', options: {list: PROJECT_TYPE_OPTIONS}}],
      group: 'business',
      description: 'Services the prospect is interested in during onboarding.',
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: 'projectName',
      title: 'Project / opportunity name',
      type: 'string',
      group: 'business',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'projectDescription',
      title: 'Project description',
      type: 'text',
      rows: 4,
      group: 'business',
      validation: (Rule) => Rule.max(4000),
    }),
    defineField({
      name: 'estimatedBudget',
      title: 'Estimated budget',
      type: 'number',
      group: 'business',
      validation: (Rule) => Rule.min(0).precision(2),
    }),
    defineField({
      name: 'estimatedBudgetCurrency',
      title: 'Estimated budget currency',
      type: 'string',
      group: 'business',
      options: {list: CURRENCY_OPTIONS, layout: 'radio'},
    }),
    defineField({
      name: 'expectedProjectTimeline',
      title: 'Expected project timeline',
      type: 'string',
      group: 'business',
      description: 'For example: 6–8 weeks, Q2 2027, or flexible.',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'leadSource',
      title: 'Lead source',
      type: 'string',
      group: 'business',
      options: {list: LEAD_SOURCE_OPTIONS},
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'initialContactDate',
      title: 'Initial contact date',
      type: 'date',
      group: 'business',
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'string',
      group: 'relationship',
      options: {list: PRIORITY_OPTIONS},
    }),
    defineField({
      name: 'assignedPerson',
      title: 'Assigned person',
      type: 'string',
      group: 'relationship',
      description: 'Internal person responsible for following up with this lead or client.',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'notes',
      title: 'Internal notes',
      type: 'text',
      rows: 5,
      group: 'internal',
      description: 'Private notes. For onboarding clients this is the relationship notes field.',
      validation: (Rule) => Rule.max(8000),
    }),
    defineField({
      name: 'confirmedServices',
      title: 'Confirmed services',
      type: 'array',
      of: [{type: 'string', options: {list: PROJECT_TYPE_OPTIONS}}],
      group: 'confirmation',
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: 'projectBudget',
      title: 'Agreed project budget',
      type: 'number',
      group: 'confirmation',
      validation: (Rule) => Rule.min(0).precision(2),
    }),
    defineField({
      name: 'projectCurrency',
      title: 'Project currency',
      type: 'string',
      group: 'confirmation',
      options: {list: CURRENCY_OPTIONS, layout: 'radio'},
    }),
    defineField({
      name: 'contractReference',
      title: 'Contract / agreement reference',
      type: 'string',
      group: 'confirmation',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'paymentTerms',
      title: 'Agreed payment terms',
      type: 'text',
      rows: 4,
      group: 'confirmation',
      description: 'For example: 50% upfront, 50% on delivery.',
      validation: (Rule) => Rule.max(2000),
    }),
    defineField({
      name: 'projectStartDate',
      title: 'Project start date',
      type: 'date',
      group: 'confirmation',
    }),
    defineField({
      name: 'expectedDeliveryDate',
      title: 'Expected delivery date',
      type: 'date',
      group: 'confirmation',
    }),
    defineField({
      name: 'assignedProjectManager',
      title: 'Assigned project manager',
      type: 'string',
      group: 'confirmation',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'confirmationDate',
      title: 'Confirmation date',
      type: 'date',
      group: 'confirmation',
    }),
    defineField({
      name: 'confirmedAt',
      title: 'Confirmed at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
      description: 'Set automatically when the onboarding client is converted.',
    }),
    defineField({
      name: 'confirmedBy',
      title: 'Confirmed by',
      type: 'string',
      group: 'internal',
      readOnly: true,
      description: 'Name of the dashboard user who performed the conversion.',
    }),
    defineField({
      name: 'confirmedByUserId',
      title: 'Confirmed by user ID',
      type: 'string',
      group: 'internal',
      readOnly: true,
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
      title: 'Name',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
    {
      title: 'Newest first',
      name: 'newestFirst',
      by: [{field: 'createdAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'name',
      company: 'company',
      email: 'email',
      clientId: 'clientId',
      lifecycleStatus: 'lifecycleStatus',
      media: 'avatar',
    },
    prepare({title, company, email, clientId, lifecycleStatus, media}) {
      const stage = lifecycleStatus === 'ONBOARDING' ? 'Onboarding' : 'Confirmed'
      return {
        title: title || email,
        subtitle: [clientId, stage, company, email].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
