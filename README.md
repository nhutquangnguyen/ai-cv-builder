# AI CV Builder

Build tailored CVs for every job application with AI assistance.

## Features

- **Professional Profile Management**: Maintain one master profile with all your work experiences, education, and skills (LinkedIn-style)
- **Job-Specific CV Creation**: Create targeted CVs for different positions and companies
- **AI-Powered Analysis**: Analyze job descriptions and match them against your profile
- **Match Scoring**: Get insights on how well you match each job with detailed scoring
- **Smart Recommendations**: Receive AI-generated suggestions to improve your CV for specific jobs
- **Multiple Templates**: Choose from various professional CV templates (coming soon)
- **PDF Export**: Export your finalized CVs as PDF files (coming soon)

## Tech Stack

- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Authentication + Storage)
- **AI**: OpenAI API (for job description analysis and recommendations)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account (https://supabase.com)
- OpenAI API key (required for AI features - get one at https://platform.openai.com)

### Setup Instructions

1. **Clone and install dependencies**

```bash
npm install
```

2. **Set up Supabase project**

   - Go to https://supabase.com and create a new project
   - Wait for your database to be ready
   - Go to Project Settings > API to get your credentials

3. **Configure environment variables**

   - Copy `.env.local.example` to `.env.local`
   - Fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENAI_API_KEY=your-openai-api-key  # Required for AI analysis
```

4. **Run database migrations**

   - In your Supabase project dashboard, go to SQL Editor
   - Copy the contents of `supabase/migrations/20250101_initial_schema.sql`
   - Paste and run the SQL to create all tables and policies

5. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Database Schema

### Core Tables

- **profiles**: User profile information (extends Supabase auth.users)
- **work_experiences**: Work history with achievements and technologies
- **education**: Educational background
- **skills**: Skills with categories and proficiency levels
- **cvs**: Generated CVs for specific job applications
- **job_analyses**: Parsed job descriptions with requirements
- **match_recommendations**: Match scores and AI recommendations
- **cv_sections**: Customized content for each CV

### Security

All tables have Row Level Security (RLS) enabled, ensuring users can only access their own data.

## Project Structure

```
ai-cv-builder/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Landing page
│   └── globals.css        # Global styles
├── components/            # React components
├── lib/
│   ├── supabase/         # Supabase client utilities
│   │   ├── client.ts     # Browser client
│   │   ├── server.ts     # Server client
│   │   └── middleware.ts # Auth middleware
│   └── types/            # TypeScript type definitions
│       └── database.ts   # Database types
├── supabase/
│   └── migrations/       # SQL migration files
└── middleware.ts         # Next.js middleware
```

## Development Roadmap

- [x] Project setup and database schema
- [x] Authentication (signup, login)
- [x] Profile management UI (work experiences, education, skills CRUD)
- [x] CV creation workflow
- [x] Job description analysis with OpenAI
- [x] Match scoring system
- [x] AI recommendations engine
- [ ] CV editing interface with AI-generated content
- [ ] Professional CV templates
- [ ] PDF export functionality

## How It Works

1. **Sign up** - Create an account and you'll land on your profile page
2. **Build your profile** - Add work experiences, education, and skills (LinkedIn-style)
3. **Create a CV** - Click "Create New CV" and paste a job description
4. **AI Analysis** - Get match scores and personalized recommendations in 10-30 seconds
5. **Review insights** - See which skills match, what's missing, and how to improve
6. **Customize** (coming soon) - Edit CV content based on AI suggestions
7. **Export** (coming soon) - Download as PDF and apply!

## License

MIT
