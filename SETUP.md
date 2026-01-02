# AI CV Builder - Setup Guide

## Quick Start

### 1. Install Dependencies
Already done! All npm packages are installed.

### 2. Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Wait for the database to initialize (usually 2-3 minutes)
3. Go to **Project Settings > API** to get your credentials

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local` and add your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
OPENAI_API_KEY=sk-your-openai-key-here
```

**Where to find these:**
- **Supabase URL & Anon Key**: Project Settings > API in your Supabase dashboard
- **OpenAI API Key**: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 4. Run Database Migrations

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the contents of `supabase/migrations/20250101_initial_schema.sql`
4. Paste into the SQL Editor
5. Click **Run** or press `Ctrl/Cmd + Enter`

You should see "Success. No rows returned" - this is expected!

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app!

## Testing the App

### Step 1: Create an Account
1. Click "Get started" on the homepage
2. Fill in your name, email, and password
3. Sign up

### Step 2: Complete Your Profile
1. After signup, you'll be redirected to your profile page
2. Add your basic information (name, contact, summary)
3. Add at least one work experience
4. Add your education
5. Add your skills

### Step 3: Create Your First CV
1. Go to "My CVs" from the navigation
2. Click "Create New CV"
3. Fill in:
   - CV Name: e.g., "Data Scientist - Google"
   - Position Title: e.g., "Senior Data Scientist"
   - Company Name: e.g., "Google"
   - Job Description: Paste a real job description (at least 100 characters)
4. Click "Create CV & Analyze"

### Step 4: Analyze the Job
1. On the CV detail page, click "Analyze Job Description"
2. Wait 10-30 seconds for AI analysis
3. Review your match score and recommendations!

## Features Implemented

- ✅ User authentication (signup/login)
- ✅ Profile management (work experience, education, skills)
- ✅ CV creation workflow
- ✅ AI-powered job description analysis
- ✅ Match scoring (overall, skills, experience, education)
- ✅ AI recommendations

## Features Coming Soon

- 📝 CV content editing interface
- 🎨 Professional CV templates
- 📄 PDF export functionality

## Troubleshooting

### "Unauthorized" error
- Make sure your Supabase environment variables are set correctly
- Check that the database migrations have been run

### "Analysis failed"
- Verify your OpenAI API key is set in `.env.local`
- Make sure you have credits in your OpenAI account
- Check the browser console for detailed error messages

### Build errors
```bash
# Clear Next.js cache
rm -rf .next

# Rebuild
npm run build
```

### Database errors
- Verify all migrations were run successfully in Supabase SQL Editor
- Check Supabase logs in the dashboard under Logs & Analytics

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Row Level Security)
- **AI**: OpenAI GPT-4o-mini
- **Deployment Ready**: Vercel, Netlify, or any Node.js host

## Need Help?

- Check the console for error messages
- Review Supabase logs in the dashboard
- Make sure all environment variables are set correctly
- Verify your OpenAI API key has available credits
