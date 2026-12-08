/**
 * Backfill the existing project documents into the Case Study model.
 *
 * Safety properties:
 * - Uses setIfMissing, so a second run never overwrites content edited in Studio.
 * - Leaves the legacy `body`, `features`, `categories`, `technologies`, and
 *   repository fields untouched.
 * - Never copies code blocks into public case study content. The old project
 *   body contains demo credentials, so the curated `solution` field is built
 *   from selected paragraphs and images only.
 * - Creates technology documents with deterministic IDs via createIfNotExists.
 *
 * Usage:
 *   npx sanity exec migrations/backfill-case-studies.ts --with-user-token -- --dry-run
 *   npx sanity exec migrations/backfill-case-studies.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-01-01'})
const dryRun = process.argv.includes('--dry-run')

type ImageBlock = {
  _type: 'image'
  _key?: string
  asset?: {_ref: string; _type: string}
  alt?: string
  caption?: string
}

type LegacyProject = {
  _id: string
  title: string
  slug: {current: string}
  body?: Array<Record<string, unknown>>
  technologies?: string[]
  mainImage?: {alt?: string; asset?: {_ref: string}}
  publishedAt?: string
}

type RichTextItem =
  | string
  | {imageCaption: string; alt?: string; caption?: string}
  | {imageIndex: number; alt?: string; caption?: string}

type CaseStudySeed = {
  industry: string
  solutionType: string
  featured?: boolean
  publishedAt: string
  heroHeadline: string
  shortDescription: string
  challenge: string[]
  approach: string[]
  solution: RichTextItem[]
  engineering: string[]
  outcomes: string[]
  publicWebsiteUrl?: string
  confidentialityNote?: string
  mainImageAlt: string
  supportingImages?: RichTextItem[]
}

type TechnologyDefinition = {
  name: string
  category: string
  website?: string
}

const TECHNOLOGY_CATEGORY_ORDER = [
  'Frontend',
  'Backend',
  'Database',
  'Mobile',
  'Infrastructure',
  'AI & automation',
  'Payments',
  'Authentication',
  'CMS',
  'State management',
  'Data visualisation',
  'Tooling',
  'Other',
]

const TECHNOLOGIES: Record<string, TechnologyDefinition> = {
  react: {name: 'React', category: 'Frontend', website: 'https://react.dev'},
  nextjs: {name: 'Next.js', category: 'Frontend', website: 'https://nextjs.org'},
  typescript: {
    name: 'TypeScript',
    category: 'Frontend',
    website: 'https://www.typescriptlang.org',
  },
  tailwindcss: {name: 'Tailwind CSS', category: 'Frontend', website: 'https://tailwindcss.com'},
  reactnative: {
    name: 'React Native',
    category: 'Mobile',
    website: 'https://reactnative.dev',
  },
  nodejs: {name: 'Node.js', category: 'Backend', website: 'https://nodejs.org'},
  express: {name: 'Express.js', category: 'Backend', website: 'https://expressjs.com'},
  python: {name: 'Python', category: 'Backend', website: 'https://www.python.org'},
  fastapi: {name: 'FastAPI', category: 'Backend', website: 'https://fastapi.tiangolo.com'},
  mongodb: {name: 'MongoDB', category: 'Database', website: 'https://www.mongodb.com'},
  postgresql: {
    name: 'PostgreSQL',
    category: 'Database',
    website: 'https://www.postgresql.org',
  },
  redis: {name: 'Redis', category: 'Database', website: 'https://redis.io'},
  firebase: {
    name: 'Firebase',
    category: 'Infrastructure',
    website: 'https://firebase.google.com',
  },
  jwt: {name: 'JWT', category: 'Authentication', website: 'https://jwt.io'},
  stripe: {name: 'Stripe', category: 'Payments', website: 'https://stripe.com'},
  reacthooks: {
    name: 'React Hooks',
    category: 'Frontend',
    website: 'https://react.dev/reference/react',
  },
  sanity: {name: 'Sanity', category: 'CMS', website: 'https://www.sanity.io'},
  framermotion: {name: 'Framer Motion', category: 'Frontend', website: 'https://motion.dev'},
  vercel: {name: 'Vercel', category: 'Infrastructure', website: 'https://vercel.com'},
  flutter: {name: 'Flutter', category: 'Mobile', website: 'https://flutter.dev'},
  riverpod: {
    name: 'Riverpod',
    category: 'State management',
    website: 'https://riverpod.dev',
  },
  http: {name: 'HTTP', category: 'Other'},
  sharedpreferences: {name: 'SharedPreferences', category: 'Mobile'},
  fluttersvg: {name: 'flutter_svg', category: 'Mobile'},
  cachednetworkimage: {name: 'cached_network_image', category: 'Mobile'},
  shimmer: {name: 'Shimmer', category: 'Mobile'},
  badges: {name: 'badges', category: 'Mobile'},
  flutterlocalnotifications: {name: 'Flutter Local Notifications', category: 'Mobile'},
  workmanager: {name: 'Workmanager', category: 'Mobile'},
  urllauncher: {name: 'url_launcher', category: 'Mobile'},
  reactdom: {name: 'React DOM', category: 'Frontend', website: 'https://react.dev'},
  reduxtoolkit: {
    name: 'Redux Toolkit',
    category: 'State management',
    website: 'https://redux-toolkit.js.org',
  },
  reactredux: {
    name: 'React Redux',
    category: 'State management',
    website: 'https://react-redux.js.org',
  },
  reduxwrapper: {name: 'Redux Wrapper', category: 'State management'},
  tailwindmerge: {
    name: 'tailwind-merge',
    category: 'Frontend',
    website: 'https://github.com/dcastil/tailwind-merge',
  },
  reacthookform: {
    name: 'React Hook Form',
    category: 'Frontend',
    website: 'https://react-hook-form.com',
  },
  recharts: {name: 'Recharts', category: 'Data visualisation', website: 'https://recharts.org'},
  lucidereact: {name: 'Lucide React', category: 'Frontend', website: 'https://lucide.dev'},
  reacthottoast: {
    name: 'React Hot Toast',
    category: 'Frontend',
    website: 'https://react-hot-toast.com',
  },
}

const TECHNOLOGY_ALIASES: Record<string, string> = {
  mongodb: 'mongodb',
  expressjs: 'express',
  express: 'express',
  reactjs: 'react',
  react19: 'react',
  react: 'react',
  reactdom: 'reactdom',
  nodejs: 'nodejs',
  nextjs: 'nextjs',
  firebase: 'firebase',
  jwt: 'jwt',
  stripe: 'stripe',
  hook: 'reacthooks',
  hooks: 'reacthooks',
  reacthooks: 'reacthooks',
  sanitycms: 'sanity',
  sanity: 'sanity',
  tailwindcss: 'tailwindcss',
  framermotion: 'framermotion',
  vercel: 'vercel',
  flutter: 'flutter',
  riverpod: 'riverpod',
  http: 'http',
  sharedpreferences: 'sharedpreferences',
  fluttersvg: 'fluttersvg',
  cachednetworkimage: 'cachednetworkimage',
  shimmer: 'shimmer',
  badges: 'badges',
  flutterlocalnotifications: 'flutterlocalnotifications',
  workmanager: 'workmanager',
  urllauncher: 'urllauncher',
  typescript: 'typescript',
  reduxtoolkit: 'reduxtoolkit',
  reactredux: 'reactredux',
  reduxwrapper: 'reduxwrapper',
  tailwindmerge: 'tailwindmerge',
  reacthookform: 'reacthookform',
  recharts: 'recharts',
  lucidereact: 'lucidereact',
  reacthottoast: 'reacthottoast',
}

const CASE_STUDIES: Record<string, CaseStudySeed> = {
  'theater-arts-institute': {
    industry: 'Education',
    solutionType: 'Learning Management System',
    featured: true,
    publishedAt: '2025-04-11',
    heroHeadline: 'A learning platform where every role has the right tools.',
    shortDescription:
      'A full-stack learning management system for administrators, instructors, and students, covering course approval, enrollment, and secure payments.',
    challenge: [
      'The institute needed to run course publishing, enrollment, and payments across three distinct roles — administrators, instructors, and students. Each role needed its own workflow, but all of them had to operate on the same course and transaction data.',
      'The platform needed clear access boundaries, a reliable record of every enrollment, and a course approval process that kept unpublished submissions out of the student catalogue.',
    ],
    approach: [
      'Qodeax structured the product around three role-specific dashboards rather than forcing every user through the same interface. The backend was organised as a modular API for users, courses, enrollments, and payments, while the frontend used reusable React components and hooks.',
      'Course approval, role permissions, and payment handling were treated as core workflows. Stripe Elements handled card data, JWT protected role-based access, and Firebase supported media and real-time features.',
    ],
    solution: [
      'The platform gives administrators a central view of platform activity: they can review course submissions, manage users and roles, and monitor enrollments from one dashboard.',
      {imageCaption: 'Admin Dashboard'},
      'Instructors create and manage their own courses, track enrollments, and see course-level activity. The course creation flow captures metadata and media, then sends submissions into the administrator approval queue.',
      {imageCaption: 'Instructor: Dashboard'},
      'Students browse approved courses, add them to a cart, and complete payment through Stripe. After checkout, the platform records the transaction and gives the student access to the enrolled course.',
      {imageCaption: 'Student: Secure Terminal Checkout'},
      'A role-secured API keeps each dashboard within its permissions. Administrators can change roles, instructors only manage their own catalogue, and students see their own enrollments and payment history.',
    ],
    engineering: [
      'Role-based access control is enforced through JWT authentication at the API layer, so each dashboard can only perform actions allowed for its role.',
      'Stripe Elements keeps card handling on the client and out of the application server, while the backend creates and confirms payment intents.',
      'MongoDB stores users, courses, enrollments, and transactions; Firebase handles media and real-time features.',
      'React hooks and reusable components keep the three dashboards consistent without duplicating every interaction.',
    ],
    outcomes: [
      'Course approval, enrollment, and payment records now live in one system with role-specific access. Administrators can review submissions before publication, instructors manage their own catalogue, and students enrol and pay through a single flow.',
      'Students also get an itemised billing ledger, with transaction references stored for auditability.',
    ],
    confidentialityNote:
      'The demo application is not linked publicly. Approved interface screens are shown here.',
    mainImageAlt: 'Theater Arts Institute learning management system dashboard',
  },
  'modern-personal-blog-site': {
    industry: 'Media & Publishing',
    solutionType: 'Content Platform',
    publishedAt: '2026-06-15',
    heroHeadline: 'A publishing platform designed around the reading experience.',
    shortDescription:
      'A Next.js and Sanity content platform built for fast, readable articles, category discovery, and a publishing workflow that does not require frontend changes.',
    challenge: [
      'The site needed a publishing workflow that stayed independent of the frontend. Articles, categories, author metadata, and reading stats had to be managed from one content workspace while the public site stayed fast and search-friendly.',
      'Readers needed a clean long-form layout, clear category navigation, and quick access to the latest writing. The platform also needed to keep article rendering and metadata consistent as the archive grew.',
    ],
    approach: [
      'The build used a decoupled architecture: Next.js handled rendering and routing, while Sanity provided structured content and a headless editing workflow.',
      'The article template, category routes, author blocks, and newsletter placements all read from the same structured content source.',
      'Performance work focused on server rendering, Sanity CDN image delivery, and a reading layout that keeps the article itself in the foreground.',
    ],
    solution: [
      'The homepage presents the latest writing with a clear entry point and live archive stats sourced from Sanity. Each card carries its category, author, and reading metadata.',
      {imageCaption: 'Hero Landing & Dynamic Statistical Segment'},
      'The article template renders Portable Text as semantic HTML, with a two-column reading layout, category navigation, and share actions built from the current URL.',
      {imageCaption: 'Article Reading Flow and Sidebar Grid Layout'},
      'Category routes filter the archive from the same content source, while author blocks and related tags keep discovery connected to the article.',
      {imageCaption: 'Category Archive Filtering View'},
      'A newsletter module is available at the footer and article level, so readers can subscribe without leaving the reading flow.',
    ],
    engineering: [
      'Content lives in Sanity, so publishing a new article does not require a frontend deploy.',
      'Next.js server rendering and Sanity’s image CDN keep the reading experience fast while still allowing content updates.',
      'Portable Text is mapped to semantic HTML, and category and author routes are generated from the same structured content.',
      'The layout uses a content-first reading width with reusable cards and shared metadata components.',
    ],
    outcomes: [
      'Published articles are available through server-rendered pages with category routes, author details, and reading metadata.',
      'The author can publish and organise content from Sanity without touching the frontend.',
    ],
    publicWebsiteUrl: 'https://blog.barkatulla.com/',
    mainImageAlt: 'Modern personal blog homepage with an article archive',
  },
  'medicareplc-android-app': {
    industry: 'Healthcare & Pharmacy Retail',
    solutionType: 'Mobile Commerce App',
    publishedAt: '2026-06-15',
    heroHeadline: 'A mobile storefront built for the way pharmacies actually order.',
    shortDescription:
      'A Flutter commerce app for pharmaceutical retail, covering catalogue discovery, cart, checkout, order history, and account management.',
    challenge: [
      'Pharmacy customers needed to browse a large medicine catalogue, compare pack sizes and pricing, and place orders without friction. The mobile storefront had to handle authentication, stock-aware product data, delivery details, and order tracking in one flow.',
      'The catalogue includes multiple manufacturers, pack sizes, and product forms. The app needed to keep those distinctions clear while keeping the shopping and checkout experience simple.',
    ],
    approach: [
      'Qodeax handled the complete Flutter build: interface implementation, REST API integration, authentication, state management, cart and checkout flows, and order management.',
      'The work was organised around the customer journey from catalogue browsing to order confirmation. Shared state handled the calculations that update throughout that journey, including subtotals, discounts, and multi-batch pricing.',
    ],
    solution: [
      'The app opens on a product dashboard with infinite scrolling, live pricing, and filtering across the pharmaceutical catalogue. A company registry lets customers browse inventory by manufacturer.',
      {
        imageIndex: 0,
        alt: 'MediCarePLC Android app product dashboard',
        caption: 'Product dashboard',
      },
      'The shopping bag updates subtotals, savings, and the payable amount as quantities change. Checkout produces an itemised breakdown across multiple batches, with delivery address management and cash-on-delivery support.',
      {
        imageIndex: 3,
        alt: 'MediCarePLC Android app checkout and order verification',
        caption: 'Checkout and order verification',
      },
      'Customers can search the medicine index locally, review order history from pending to delivered, and open an itemised receipt for each order. Account management separates verified pharmacy details from editable profile fields.',
      'Order status updates and confirmation alerts keep the customer informed through the delivery lifecycle.',
    ],
    engineering: [
      'Flutter and provider-based state management keep cart totals and order state consistent across the app.',
      'A search delegate filters the medicine index locally for instant results without a network round trip.',
      'Multi-batch pricing is modelled explicitly so mixed-quantity orders produce an accurate itemised total.',
      'REST APIs handle authentication and order data, while session and display preferences stay on the device.',
    ],
    outcomes: [
      'Customers can move from medicine discovery to checkout and order history in one app, including multi-batch pricing, delivery details, and order status updates.',
      'The storefront keeps product and order information consistent across the journey.',
    ],
    publicWebsiteUrl:
      'https://play.google.com/store/apps/details?id=com.medicareplc.app',
    mainImageAlt: 'MediCarePLC Android app product catalogue',
  },
  'medicareplc-admin-dashboard': {
    industry: 'Healthcare Operations',
    solutionType: 'Business Operations System',
    publishedAt: '2026-06-16',
    heroHeadline: 'One control centre for orders, inventory, and revenue.',
    shortDescription:
      'A Next.js operations dashboard for a pharmaceutical retailer, covering orders, inventory, customer approvals, and revenue reporting.',
    challenge: [
      'The customer-facing storefront ran on a separate Flutter app. The team needed one control centre for orders, stock, customer approvals, and revenue, with access limited to administrators.',
      'The dashboard also had to surface the daily operational picture — pending orders, low stock, new registrations, and sales trends — in focused views.',
    ],
    approach: [
      'The dashboard was built from the ground up as the operational control centre for the storefront. Next.js App Router and TypeScript provided the application foundation, Redux Toolkit handled shared state, and the interface was divided into focused views for analytics, customers, catalogue, orders, and reports.',
      'The build prioritised fast scanning of large datasets: paginated tables, status filters, consistent row actions, and summary cards that update from the same data.',
    ],
    solution: [
      'The overview brings daily, weekly, and monthly performance into one view, with revenue and order trends alongside lifetime metrics.',
      {imageCaption: 'Analytics & Sales Overview'},
      'Customer registrations arrive in an approval queue. Administrators can verify an account or remove it before it becomes active, then manage approved accounts from a searchable ledger.',
      {imageCaption: 'Customer Pipeline Management'},
      'Inventory views show product images, pricing, stock levels, and status badges, with controls for editing, featuring, or removing listings. Trending and banner sections control what appears in the mobile storefront.',
      {imageCaption: 'Main Product Inventory'},
      'Order management groups transactions by status, with invoice printing, receipt generation, and direct status updates. Reports separate delivered revenue from cancelled orders so the operational picture stays accurate.',
      {imageCaption: 'Active Order Management Matrix'},
      'A notification hub supports targeted messages and system-wide announcements, while the admin profile panel centralises credentials, security, and interface preferences.',
    ],
    engineering: [
      'Next.js App Router and TypeScript gave the dashboard a typed, maintainable foundation for data-heavy views.',
      'Redux Toolkit centralised shared server state so analytics, order, and catalogue screens could stay consistent.',
      'New customer registrations are held in an approval queue rather than activated automatically, keeping access control explicit.',
      'Analytics use Recharts with date-range controls; order and inventory tables are paginated to keep large datasets manageable.',
    ],
    outcomes: [
      'The operations team can manage orders, inventory, customer approvals, and revenue reporting from one dashboard.',
      'Each view is built around a specific operational task, with status filters and summary metrics that reflect the same underlying data.',
    ],
    confidentialityNote:
      'This is an internal business system. The dashboard is not publicly accessible; approved interface screens are shown here.',
    mainImageAlt: 'MediCarePLC admin dashboard analytics overview',
  },
}

let keyCounter = 0

function nextKey(prefix: string) {
  keyCounter += 1
  return `${prefix}-${keyCounter.toString(36)}`
}

type PortableBlock = Record<string, unknown>

function paragraph(text: string): PortableBlock {
  return {
    _type: 'block',
    _key: nextKey('block'),
    style: 'normal',
    markDefs: [],
    children: [
      {
        _type: 'span',
        _key: nextKey('span'),
        marks: [],
        text,
      },
    ],
  }
}

function bulletList(items: string[]): PortableBlock[] {
  return items.map((text) => ({
    ...paragraph(text),
    listItem: 'bullet',
    level: 1,
  }))
}

function technologyKey(raw: string) {
  const normalised = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  return TECHNOLOGY_ALIASES[normalised] || normalised || 'unknown'
}

function technologyDefinition(raw: string) {
  const key = technologyKey(raw)
  const known = TECHNOLOGIES[key]

  if (known) return {key, ...known}

  return {
    key,
    name: raw.trim(),
    category: 'Other',
  }
}

function findImage(body: Array<Record<string, unknown>> | undefined, caption?: string, index?: number) {
  const images = (body || []).filter(
    (block): block is Record<string, unknown> => block._type === 'image',
  )

  if (typeof index === 'number') {
    return images[index] as ImageBlock | undefined
  }

  if (!caption) return undefined

  return images.find((image) => {
    const imageCaption = typeof image.caption === 'string' ? image.caption.trim() : ''
    return imageCaption.toLowerCase() === caption.trim().toLowerCase()
  }) as ImageBlock | undefined
}

function buildRichText(
  items: RichTextItem[],
  body: Array<Record<string, unknown>> | undefined,
  title: string,
): PortableBlock[] {
  return items.flatMap((item): PortableBlock[] => {
    if (typeof item === 'string') {
      return [paragraph(item)]
    }

    const imageCaption = 'imageCaption' in item ? item.imageCaption : undefined
    const imageIndex = 'imageIndex' in item ? item.imageIndex : undefined
    const source = findImage(body, imageCaption, imageIndex)
    if (!source?.asset?._ref) {
      console.warn(`  ! Missing image for ${title}: ${JSON.stringify(item)}`)
      return []
    }

    return [
      {
        _type: 'image',
        _key: nextKey('image'),
        asset: {
          _type: 'reference',
          _ref: source.asset._ref,
        },
        alt: item.alt || source.alt || `${title} interface`,
        ...(item.caption || source.caption
          ? {caption: item.caption || source.caption}
          : {}),
      },
    ]
  })
}

function sortTechnologies(rawTechnologies: string[]) {
  const seen = new Set<string>()

  return rawTechnologies
    .map((raw) => technologyDefinition(raw))
    .filter((technology) => {
      if (seen.has(technology.key)) return false
      seen.add(technology.key)
      return true
    })
    .sort((a, b) => {
      const categoryDifference =
        TECHNOLOGY_CATEGORY_ORDER.indexOf(a.category) -
        TECHNOLOGY_CATEGORY_ORDER.indexOf(b.category)
      if (categoryDifference !== 0) return categoryDifference
      return a.name.localeCompare(b.name)
    })
}

async function main() {
  console.log(dryRun ? 'Running case study backfill in dry-run mode.' : 'Running case study backfill.')

  const projects = await client.fetch<LegacyProject[]>(
    `*[_type == "project"] | order(_createdAt asc) {
      _id,
      title,
      slug,
      body,
      technologies,
      mainImage,
      publishedAt
    }`,
  )

  console.log(`Found ${projects.length} project documents.`)

  const allTechnologies = new Map<string, TechnologyDefinition>()
  for (const project of projects) {
    for (const raw of project.technologies || []) {
      const definition = technologyDefinition(raw)
      allTechnologies.set(definition.key, definition)
    }
  }

  console.log(`Preparing ${allTechnologies.size} reusable technology documents.`)

  if (!dryRun) {
    for (const [key, definition] of allTechnologies) {
      await client.createIfNotExists({
        _id: `technology-${key}`,
        _type: 'technology',
        name: definition.name,
        slug: {_type: 'slug', current: key},
        category: definition.category,
        ...(definition.website ? {website: definition.website} : {}),
      })
    }
  }

  for (const project of projects) {
    const slug = project.slug?.current
    const seed = slug ? CASE_STUDIES[slug] : undefined

    if (!seed) {
      console.warn(`- ${project.title}: no case study seed found; leaving document unchanged.`)
      continue
    }

    const technologyStack = sortTechnologies(project.technologies || []).map(
      (technology, index) => ({
        _key: `tech-${index}`,
        _type: 'reference',
        _ref: `technology-${technology.key}`,
      }),
    )

    const patch = {
      shortDescription: seed.shortDescription,
      industry: seed.industry,
      solutionType: seed.solutionType,
      featured: seed.featured ?? false,
      publishedAt: project.publishedAt || seed.publishedAt,
      visibility: 'public',
      heroHeadline: seed.heroHeadline,
      challenge: buildRichText(seed.challenge, project.body, project.title),
      approach: buildRichText(seed.approach, project.body, project.title),
      solution: buildRichText(seed.solution, project.body, project.title),
      engineeringDecisions: bulletList(seed.engineering),
      outcomes: buildRichText(seed.outcomes, project.body, project.title),
      ...(seed.supportingImages?.length
        ? {
            supportingImages: buildRichText(seed.supportingImages, project.body, project.title),
          }
        : {}),
      ...(technologyStack.length ? {technologyStack} : {}),
      ...(seed.publicWebsiteUrl ? {publicWebsiteUrl: seed.publicWebsiteUrl} : {}),
      ...(seed.confidentialityNote
        ? {confidentialityNote: seed.confidentialityNote}
        : {}),
      seo: {
        _type: 'seo',
        metaTitle: `${project.title} Case Study`,
        metaDescription: seed.shortDescription,
      },
    }

    const mainImageAltMissing =
      Boolean(project.mainImage?.asset?._ref) && !project.mainImage?.alt

    console.log(
      dryRun
        ? `- ${project.title}: would backfill ${technologyStack.length} technologies.`
        : `- ${project.title}: backfilling ${technologyStack.length} technologies.`,
    )

    if (dryRun) continue

    await client.patch(project._id).setIfMissing(patch).commit()

    if (mainImageAltMissing) {
      await client.patch(project._id).set({'mainImage.alt': seed.mainImageAlt}).commit()
    }
  }

  console.log(dryRun ? 'Dry run complete. No documents changed.' : 'Backfill complete.')
}

main().catch((error) => {
  console.error('Case study backfill failed:', error)
  process.exit(1)
})
