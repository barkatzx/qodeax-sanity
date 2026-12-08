import {defineField, defineType} from 'sanity'

const VISIBILITY_OPTIONS = [
  {
    title: 'Public',
    value: 'public',
    description: 'Visible on the website with the approved public content.',
  },
  {
    title: 'Anonymised',
    value: 'anonymized',
    description:
      'Visible on the website, but client identity and public links are hidden. Use a generic project title and leave Client name empty.',
  },
  {
    title: 'Private',
    value: 'private',
    description: 'Kept in the CMS for internal reference. Never returned by public website queries.',
  },
]

export default defineType({
  name: 'project',
  title: 'Case study',
  type: 'document',
  groups: [
    {name: 'overview', title: 'Overview', default: true},
    {name: 'story', title: 'Case study'},
    {name: 'engineering', title: 'Engineering'},
    {name: 'outcomes', title: 'Outcomes'},
    {name: 'media', title: 'Media'},
    {name: 'links', title: 'Links & CTA'},
    {name: 'seo', title: 'SEO'},
    {name: 'legacy', title: 'Legacy archive'},
  ],

  fields: [
    // ---------------------------------------------------------------------
    // Overview
    // ---------------------------------------------------------------------
    defineField({
      name: 'title',
      title: 'Project or product name',
      type: 'string',
      group: 'overview',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'overview',
      options: {
        source: 'title',
        maxLength: 96,
      },
      description: 'Changing this changes the public case study URL. Add a redirect if a published URL must change.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'text',
      rows: 3,
      group: 'overview',
      description: 'One or two business-focused sentences used on cards, search results, and metadata.',
      validation: (Rule) =>
        Rule.max(240).warning('Keep the short description under 240 characters.'),
    }),

    defineField({
      name: 'industry',
      title: 'Industry',
      type: 'string',
      group: 'overview',
      description: 'For example: Healthcare, Education, Media, Logistics, Financial services.',
    }),

    defineField({
      name: 'solutionType',
      title: 'Solution type',
      type: 'string',
      group: 'overview',
      description: 'For example: SaaS platform, Mobile application, Operations system, AI product.',
    }),

    defineField({
      name: 'featured',
      title: 'Featured case study',
      type: 'boolean',
      group: 'overview',
      initialValue: false,
      description: 'Featured case studies are placed first on the projects page.',
    }),

    defineField({
      name: 'publishedAt',
      title: 'Publication date',
      type: 'date',
      group: 'overview',
      initialValue: () => new Date().toISOString().slice(0, 10),
      description: 'Used for ordering and the project year. Publishing still happens through Sanity’s publish workflow.',
    }),

    defineField({
      name: 'visibility',
      title: 'Public visibility',
      type: 'string',
      group: 'overview',
      initialValue: 'public',
      options: {list: VISIBILITY_OPTIONS, layout: 'radio'},
      description:
        'Private case studies are excluded from the website. Anonymised case studies are public without client identity.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'clientName',
      title: 'Client name',
      type: 'string',
      group: 'overview',
      description: 'Optional. Only publish this with client approval.',
    }),

    defineField({
      name: 'showClientName',
      title: 'Show client name publicly',
      type: 'boolean',
      group: 'overview',
      initialValue: false,
      description: 'Leave off unless the client has approved public attribution.',
      hidden: ({parent}) => !parent?.clientName,
    }),

    defineField({
      name: 'clientLogo',
      title: 'Client logo',
      type: 'image',
      group: 'overview',
      options: {hotspot: true},
      description:
        'Optional. Only add a client logo when written approval covers public use. Leave empty for anonymised studies.',
      hidden: ({parent}) => !parent?.showClientName,
    }),

    defineField({
      name: 'heroHeadline',
      title: 'Hero headline',
      type: 'string',
      group: 'overview',
      description: 'A business-facing headline about the challenge or outcome. Avoid generic taglines.',
      validation: (Rule) => Rule.max(120).warning('Keep the hero headline short enough to scan.'),
    }),

    // ---------------------------------------------------------------------
    // Case study story
    // ---------------------------------------------------------------------
    defineField({
      name: 'challenge',
      title: 'Business challenge',
      type: 'caseStudyContent',
      group: 'story',
      description:
        'The client’s context, the problem, and why a new product or system was necessary. Use business language, not feature lists.',
    }),

    defineField({
      name: 'approach',
      title: 'Our approach',
      type: 'caseStudyContent',
      group: 'story',
      description:
        'How Qodeax worked: discovery, product planning, workflow design, prioritisation, and technical planning. Only add what actually happened.',
    }),

    defineField({
      name: 'solution',
      title: 'The solution',
      type: 'caseStudyContent',
      group: 'story',
      description:
        'What Qodeax built and how it solves the challenge. Approved visuals can be added inside this field.',
    }),

    defineField({
      name: 'supportingImages',
      title: 'Supporting visuals',
      type: 'array',
      group: 'story',
      options: {layout: 'grid'},
      description:
        'Optional approved screens or diagrams. Keep this curated; the case study should not become a screenshot gallery.',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              validation: (Rule) => Rule.required().warning('Alt text is strongly recommended'),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        },
      ],
    }),

    // ---------------------------------------------------------------------
    // Engineering
    // ---------------------------------------------------------------------
    defineField({
      name: 'engineeringDecisions',
      title: 'Engineering decisions',
      type: 'caseStudyContent',
      group: 'engineering',
      description:
        'Important architecture, API, data, security, performance, or integration decisions. Do not include credentials, internal URLs, or confidential infrastructure details.',
    }),

    defineField({
      name: 'technologyStack',
      title: 'Technology stack',
      type: 'array',
      group: 'engineering',
      description: 'Select only technologies actually used on this project.',
      of: [{type: 'reference', to: [{type: 'technology'}]}],
      validation: (Rule) => Rule.unique(),
    }),

    // ---------------------------------------------------------------------
    // Outcomes
    // ---------------------------------------------------------------------
    defineField({
      name: 'outcomes',
      title: 'Outcomes and business value',
      type: 'caseStudyContent',
      group: 'outcomes',
      description:
        'Verified results or qualitative value. Never add invented statistics, revenue figures, or customer counts.',
    }),

    defineField({
      name: 'outcomeMetrics',
      title: 'Verified metrics',
      type: 'array',
      group: 'outcomes',
      description:
        'Optional. Add only figures the client has verified. Leave empty when no verified data exists.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'value',
              title: 'Value',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'context',
              title: 'Context',
              type: 'string',
              description: 'Explain how the metric was measured.',
            }),
          ],
          preview: {
            select: {title: 'value', subtitle: 'label'},
          },
        },
      ],
    }),

    // ---------------------------------------------------------------------
    // Media
    // ---------------------------------------------------------------------
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'image',
      group: 'media',
      options: {hotspot: true},
      description: 'Approved public visual for the case study hero and social sharing.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          validation: (Rule) => Rule.required().warning('Alt text is strongly recommended'),
        }),
      ],
    }),

    defineField({
      name: 'mainImage',
      title: 'Legacy / fallback image',
      type: 'image',
      group: 'media',
      options: {hotspot: true},
      description:
        'Retained for existing project content and homepage previews. Used when no hero image is set.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
        }),
      ],
    }),

    // ---------------------------------------------------------------------
    // Links and CTA
    // ---------------------------------------------------------------------
    defineField({
      name: 'publicWebsiteUrl',
      title: 'Public website or product page',
      type: 'url',
      group: 'links',
      description:
        'Optional. Only an approved public business, product, or store page. Never add a private application URL.',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),

    defineField({
      name: 'confidentialityNote',
      title: 'Confidentiality note',
      type: 'text',
      rows: 2,
      group: 'links',
      description:
        'Optional public note explaining what is withheld, for example that the application is private.',
    }),

    defineField({
      name: 'ctaTitle',
      title: 'CTA title',
      type: 'string',
      group: 'links',
      description: 'Optional. Defaults to a standard Qodeax CTA.',
    }),

    defineField({
      name: 'ctaDescription',
      title: 'CTA description',
      type: 'text',
      rows: 2,
      group: 'links',
    }),

    defineField({
      name: 'ctaLabel',
      title: 'CTA button label',
      type: 'string',
      group: 'links',
      description: 'Optional. Defaults to “Discuss a similar project”.',
    }),

    defineField({
      name: 'ctaHref',
      title: 'CTA link',
      type: 'string',
      group: 'links',
      description: 'Optional. Defaults to the contact section on the homepage.',
      validation: (Rule) =>
        Rule.regex(/^(https?:\/\/|\/|#|mailto:|tel:)/, {
          name: 'relative or absolute link',
          invert: false,
        }).warning('Use a relative path, anchor, or an http(s), mailto, or tel link.'),
    }),

    // ---------------------------------------------------------------------
    // SEO
    // ---------------------------------------------------------------------
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'seo',
      description:
        'Optional overrides. Fall back to the title and short description when empty. Do not add the “| Qodeax” suffix; the site adds it automatically.',
    }),

    // ---------------------------------------------------------------------
    // Legacy archive
    // ---------------------------------------------------------------------
    defineField({
      name: 'body',
      title: 'Legacy project description',
      type: 'blockContent',
      group: 'legacy',
      description:
        'Retained from the original portfolio layout. It may contain demo credentials, so it is not rendered on the new case study pages and never used for metadata. Do not copy credentials into public sections.',
    }),

    defineField({
      name: 'features',
      title: 'Legacy key features',
      type: 'array',
      group: 'legacy',
      of: [{type: 'string'}],
      description: 'Retained for archive purposes. The new case study uses the story sections instead.',
    }),

    defineField({
      name: 'categories',
      title: 'Legacy categories',
      type: 'array',
      group: 'legacy',
      of: [{type: 'string'}],
      description: 'Retained for archive and homepage previews. Prefer Industry and Solution type.',
    }),

    defineField({
      name: 'technologies',
      title: 'Legacy technology list',
      type: 'array',
      group: 'legacy',
      of: [{type: 'string'}],
      description:
        'Retained for archive and homepage previews. Use the Technology stack references for public case studies.',
    }),

    defineField({
      name: 'liveLink',
      title: 'Legacy live link',
      type: 'url',
      group: 'legacy',
      description:
        'Retained for archive purposes only. It may point at a private or demo application, so the public site does not render it. Use Public website or product page instead.',
    }),

    defineField({
      name: 'clientRepo',
      title: 'Legacy client repository',
      type: 'url',
      group: 'legacy',
      description: 'Internal archive only. Repository links are never rendered publicly.',
    }),

    defineField({
      name: 'serverRepo',
      title: 'Legacy server repository',
      type: 'url',
      group: 'legacy',
      description: 'Internal archive only. Repository links are never rendered publicly.',
    }),
  ],

  preview: {
    select: {
      title: 'title',
      media: 'heroImage',
      fallbackMedia: 'mainImage',
      industry: 'industry',
      solutionType: 'solutionType',
      visibility: 'visibility',
      featured: 'featured',
    },
    prepare({title, media, fallbackMedia, industry, solutionType, visibility, featured}) {
      const context = [industry, solutionType].filter(Boolean).join(' · ')
      const flags = [featured ? 'Featured' : null, visibility === 'private' ? 'Private' : null]
        .filter(Boolean)
        .join(' · ')

      return {
        title: flags ? `${title} — ${flags}` : title,
        subtitle: context || undefined,
        media: media || fallbackMedia,
      }
    },
  },

  orderings: [
    {
      title: 'Featured first',
      name: 'featuredFirst',
      by: [
        {field: 'featured', direction: 'desc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
    {
      title: 'Newest first',
      name: 'newestFirst',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
    {
      title: 'Title',
      name: 'titleAsc',
      by: [{field: 'title', direction: 'asc'}],
    },
  ],
})
