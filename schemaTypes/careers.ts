// schemas/careers.ts
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'careers',
  title: 'Careers',
  type: 'document',
  groups: [
    {name: 'basics', title: 'Role basics', default: true},
    {name: 'content', title: 'Role details'},
    {name: 'requirements', title: 'Requirements & benefits'},
    {name: 'application', title: 'Application'},
    {name: 'publishing', title: 'Publishing & SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Job Title',
      type: 'string',
      group: 'basics',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'basics',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'department',
      title: 'Department',
      type: 'string',
      group: 'basics',
      options: {
        list: [
          {title: 'Engineering', value: 'engineering'},
          {title: 'Design', value: 'design'},
          {title: 'Marketing', value: 'marketing'},
          {title: 'Sales', value: 'sales'},
          {title: 'Product', value: 'product'},
          {title: 'Operations', value: 'operations'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'location',
      title: 'Work Arrangement',
      description: 'How the role is worked: remote, hybrid, or on-site.',
      type: 'string',
      group: 'basics',
      options: {
        list: [
          {title: 'Remote', value: 'remote'},
          {title: 'Hybrid', value: 'hybrid'},
          {title: 'On-site', value: 'onsite'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'locationDetail',
      title: 'Location Details',
      description:
        'Optional specific location shown alongside the work arrangement, for example “Dhaka, Bangladesh”.',
      type: 'string',
      group: 'basics',
    }),

    defineField({
      name: 'employmentType',
      title: 'Employment Type',
      type: 'string',
      group: 'basics',
      options: {
        list: [
          {title: 'Full-time', value: 'fulltime'},
          {title: 'Part-time', value: 'parttime'},
          {title: 'Contract', value: 'contract'},
          {title: 'Internship', value: 'internship'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'experienceLevel',
      title: 'Experience Level',
      type: 'string',
      group: 'basics',
      options: {
        list: [
          {title: 'Entry Level', value: 'entry'},
          {title: 'Mid Level', value: 'mid'},
          {title: 'Senior Level', value: 'senior'},
          {title: 'Lead', value: 'lead'},
          {title: 'Manager', value: 'manager'},
        ],
      },
    }),

    defineField({
      name: 'summary',
      title: 'Short Summary',
      description: 'Used on the careers listing and in search results.',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (Rule) => Rule.required().max(600),
    }),

    defineField({
      name: 'description',
      title: 'Full Description',
      type: 'array',
      of: [{type: 'block'}],
      group: 'content',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'responsibilities',
      title: 'Key Responsibilities',
      type: 'array',
      of: [{type: 'string'}],
      group: 'requirements',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'requirements',
      title: 'Required Qualifications',
      type: 'array',
      of: [{type: 'string'}],
      group: 'requirements',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'niceToHave',
      title: 'Preferred Qualifications',
      type: 'array',
      of: [{type: 'string'}],
      group: 'requirements',
    }),

    defineField({
      name: 'benefits',
      title: 'Benefits',
      type: 'array',
      of: [{type: 'string'}],
      group: 'requirements',
    }),

    defineField({
      name: 'skills',
      title: 'Skills',
      type: 'array',
      of: [{type: 'string'}],
      group: 'requirements',
      options: {
        layout: 'tags',
      },
    }),

    defineField({
      name: 'salary',
      title: 'Compensation Range',
      type: 'object',
      group: 'requirements',
      options: {collapsible: true, collapsed: false},
      fields: [
        defineField({
          name: 'min',
          title: 'Minimum',
          type: 'number',
        }),
        defineField({
          name: 'max',
          title: 'Maximum',
          type: 'number',
        }),
        defineField({
          name: 'currency',
          title: 'Currency',
          type: 'string',
          options: {
            list: [
              {title: 'USD ($)', value: 'USD'},
              {title: 'BDT (৳)', value: 'BDT'},
            ],
          },
        }),
      ],
    }),

    defineField({
      name: 'compensationNote',
      title: 'Compensation Note',
      description:
        'Optional context for the compensation, for example “Compensation is agreed per project.”',
      type: 'text',
      rows: 2,
      group: 'requirements',
    }),

    defineField({
      name: 'applicationMethod',
      title: 'Application Method',
      description: 'Choose how candidates apply. The website form stores applications in Sanity.',
      type: 'string',
      group: 'application',
      initialValue: 'form',
      options: {
        layout: 'radio',
        list: [
          {title: 'Website application form', value: 'form'},
          {title: 'External application URL', value: 'url'},
          {title: 'Email', value: 'email'},
        ],
      },
    }),

    defineField({
      name: 'applicationUrl',
      title: 'External Application URL',
      type: 'url',
      group: 'application',
      hidden: ({parent}) => parent?.applicationMethod !== 'url',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https'], allowRelative: false}),
    }),

    defineField({
      name: 'applicationEmail',
      title: 'Application Email',
      type: 'string',
      group: 'application',
      hidden: ({parent}) => parent?.applicationMethod !== 'email',
      validation: (Rule) => Rule.email(),
    }),

    defineField({
      name: 'applicationInstructions',
      title: 'Application Instructions',
      description:
        'Optional instructions shown to candidates before they apply, for example what to include.',
      type: 'text',
      rows: 4,
      group: 'application',
    }),

    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      group: 'publishing',
      initialValue: () => new Date().toISOString(),
    }),

    defineField({
      name: 'closingDate',
      title: 'Application Deadline',
      description:
        'Optional. After this date the role is shown as closed and removed from open listings.',
      type: 'datetime',
      group: 'publishing',
    }),

    defineField({
      name: 'status',
      title: 'Position Status',
      description:
        'Open roles appear publicly. Closed roles keep their page but are not listed as open. Leave unset for older postings to default to Open.',
      type: 'string',
      group: 'publishing',
      initialValue: 'open',
      options: {
        layout: 'radio',
        list: [
          {title: 'Open', value: 'open'},
          {title: 'Closed', value: 'closed'},
        ],
      },
    }),

    defineField({
      name: 'featured',
      title: 'Featured Position',
      type: 'boolean',
      group: 'publishing',
      initialValue: false,
    }),

    defineField({
      name: 'active',
      title: 'Active (legacy)',
      description:
        'Kept for older postings. Position Status now controls whether a role is shown as open.',
      type: 'boolean',
      group: 'publishing',
      initialValue: true,
    }),

    defineField({
      name: 'applicationsCount',
      title: 'Applications Received',
      description: 'Read-only legacy counter. The frontend counts applications live.',
      type: 'number',
      group: 'publishing',
      readOnly: true,
      initialValue: 0,
    }),

    defineField({
      name: 'hiringManager',
      title: 'Hiring Manager',
      type: 'reference',
      group: 'publishing',
      to: [{type: 'team'}],
    }),

    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'publishing',
    }),
  ],

  orderings: [
    {
      title: 'Featured first',
      name: 'featured',
      by: [
        {field: 'featured', direction: 'desc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
    {
      title: 'Newest first',
      name: 'newest',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],

  preview: {
    select: {
      title: 'title',
      department: 'department',
      location: 'location',
      status: 'status',
      active: 'active',
    },
    prepare(selection) {
      const {title, department, location, status, active} = selection
      const isOpen = status ? status === 'open' : active !== false
      const state = isOpen ? 'Open' : 'Closed'
      const meta = [department, location].filter(Boolean).join(' • ')

      return {
        title,
        subtitle: meta ? `${state} • ${meta}` : state,
        media: () => (isOpen ? '💼' : '🗂️'),
      }
    },
  },
})
