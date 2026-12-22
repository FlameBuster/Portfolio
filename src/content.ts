// All copy lives here; components only lay it out.

export const profile = {
  name: 'Akul S Rajeevan',
  role: 'Data Engineer',
  basedIn: 'Pune, India',
  pitch:
    "I build the pipelines that pull ad-platform data out of DV360, AppsFlyer and Branch, check it against the plan, and land it where teams make decisions, every hour.",
  // Drop the PDF in /public and set this to '/resume.pdf'. Empty hides the button.
  resumeUrl: '',
  email: 'akulrajeevan8@gmail.com',
  links: [
    { label: 'linkedin', text: 'in/akulrajeevan', href: 'https://www.linkedin.com/in/akulrajeevan/' },
    { label: 'github', text: 'FlameBuster', href: 'https://github.com/FlameBuster' },
    { label: 'instagram', text: 'b_chase18', href: 'https://www.instagram.com/b_chase18/' },
  ],
}

// Diagram and numbers inside the DV360 pacing card.
export const sources = ['DV360 · Bid Manager', 'AppsFlyer', 'Budget sheet']

export const stages = [
  { tag: '01 EXTRACT', name: 'API pulls', note: 'rate-limited, retried' },
  { tag: '02 TRANSFORM', name: 'Pacing rules', note: 'scored, alerts raised' },
  { tag: '03 LOAD', name: 'Google Sheets', note: 'client’s are read-only' },
]

export const stats = [
  { value: 14, label: 'automated pacing runs a day, 09:10 to 22:10 IST' },
  { value: 3, label: 'sources behind one planned vs achieved view' },
  { value: 1, label: 'daily pull that joins conversions and rebuilds the dashboard' },
]

type Project = {
  id: string
  cadence: string
  name: string
  desc: string
  flow?: string
  featured?: boolean // full-width card with the diagram and numbers instead of `flow`
  stack: string
  links?: { text: string; href: string }[]
}

export const projects: Project[] = [
  {
    id: 'pipeline_01',
    cadence: 'hourly',
    name: 'DV360 pacing and alerts for redBus',
    desc: 'GitHub Actions pull delivery every hour, score pacing against the plan and raise alerts. Writes to the client’s own sheets are blocked in code, so a bad run can’t change their data.',
    featured: true,
    stack: 'Python · GitHub Actions · Bid Manager API · Sheets API',
  },
  {
    id: 'archive',
    cadence: 'earlier',
    name: 'Earlier web work',
    desc: 'Corps Archival Museum, a digitisation app for artefacts, and a YouTube summariser using Hugging Face models.',
    flow: 'Next.js / React → Node + Express → MongoDB',
    stack: 'Next.js · React · Node.js · MongoDB',
    links: [
      { text: 'CAM', href: 'https://cam-build-flamebusters-projects.vercel.app/' },
      { text: 'YT Summarizer', href: 'https://yt-summarizer-frontend.vercel.app/' },
    ],
  },
]

// Not built yet. When one ships, move it into `projects` with its repo link.
export const roadmap: Project[] = [
  {
    id: 'week_01',
    cadence: 'planned',
    name: 'Air quality warehouse for Indian cities',
    desc: 'A daily load of hourly PM2.5 and PM10 readings into a star schema, with dbt tests on every model and a rerun that never duplicates rows.',
    flow: 'Open-Meteo API → DuckDB raw → dbt star schema → Streamlit',
    stack: 'Python · SQL · dbt · DuckDB',
  },
  {
    id: 'week_02',
    cadence: 'planned',
    name: 'GitHub activity lakehouse',
    desc: 'Airflow picks up a public file of GitHub events every hour, Spark cleans it into partitioned tables, and any past day can be backfilled with one command.',
    flow: 'GH Archive → Airflow → PySpark → Iceberg → trending repos',
    stack: 'Airflow · PySpark · Iceberg · Docker',
  },
  {
    id: 'week_03',
    cadence: 'planned',
    name: 'Live Wikipedia edit stream',
    desc: 'Every public Wikipedia edit flows through Kafka into one-minute windows that flag sudden edit spikes, with late events handled and bad messages set aside.',
    flow: 'Wikimedia stream → Kafka → Spark streaming → ClickHouse → Grafana',
    stack: 'Kafka · Spark Structured Streaming · ClickHouse · Grafana',
  },
  {
    id: 'week_04',
    cadence: 'planned',
    name: 'Ad spend reconciliation',
    desc: 'Generated ad-platform, attribution and budget data reconciled daily: late conversions restate past days, budget changes keep their history, and bad rows are quarantined.',
    flow: 'generated feeds → data contracts → Postgres → dbt snapshots → alerts',
    stack: 'Postgres · dbt · pytest · GitHub Actions',
  },
]

export const toolStages = [
  { step: '01', name: 'Ingest', tools: ['DV360 API', 'CM360', 'Bid Manager', 'AppsFlyer Pull API', 'Branch', 'Gemini'] },
  { step: '02', name: 'Process', tools: ['Python', 'Node.js', 'JSON schema checks'] },
  { step: '03', name: 'Orchestrate', tools: ['GitHub Actions', 'node-cron', 'Apps Script'] },
  { step: '04', name: 'Store', tools: ['BigQuery', 'SQLite', 'CSV', 'Google Drive', 'Google Sheets'] },
  { step: '05', name: 'Serve', tools: ['React', 'Fastify', 'Streamlit', 'HTML dashboards'] },
]

export const about = [
  'I grew up in a defence family, moving across North India, and got into tech through gaming. I started out building web apps and moved into data, where I now automate campaign reporting and pacing.',
  'Off the keyboard: basketball, badminton and the gym.',
]

export const experience = [
  {
    when: 'Nov 2025 → now',
    title: 'Senior Marketing Specialist · LS Digital Group',
    note: 'BigQuery ETL pipelines that unify DV360, CM360 and MMP data into one reporting source, replacing hours of manual reporting.',
    current: true,
  },
  {
    when: 'Nov 2024 → Nov 2025',
    title: 'Business Analyst · Aristok Technologies',
    note: 'Apps Script automations that pulled ad platform, MMP and CRM data into unified reporting dashboards.',
    current: false,
  },
  {
    when: 'Jan 2024 → Jun 2024',
    title: 'Website Development Intern · College of Military Engineering',
    note: 'A MERN platform to upload and display documents, images and video, designed for more than 10,000 media files.',
    current: false,
  },
  {
    when: 'Oct 2020 → Jul 2024',
    title: 'BTech · Symbiosis Institute of Technology',
    note: 'Electrical, Electronics and Communications Engineering.',
    current: false,
  },
]
