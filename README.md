# SpendPulse — Personal Weekly Spending Tracker

A multi-user, mobile-first personal spending tracker focused on weekly budget discipline, fast transaction logging, color-and-icon-coded categorization, and visual spending analytics.

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling & Icons:** Tailwind CSS + Lucide React
- **Charts:** Recharts
- **Backend & Auth:** Supabase Auth + PostgreSQL with Row-Level Security (RLS)
- **Routing:** `HashRouter` + `base: './'` for dual compatibility with **GitHub Pages** and **Vercel**

## Setup

### 1. Configure Supabase

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `user_settings`, `categories`, and `transactions` tables.
   - Enables Row-Level Security (`auth.uid() = user_id`) on all tables.
   - Installs a signup trigger (`handle_new_user`) that automatically seeds default settings and categories (`Food`, `Travel`, `Grocery`, `Entertainment`, `Bills`, `Other`) for every new user.
3. Copy `.env.example` to `.env` and fill in your credentials from **Project Settings -> API**:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 2. Install & Run Locally

```bash
npm install
npm run dev
```

### 3. Build for Production (GitHub Pages & Vercel)

```bash
npm run build
```

The generated `dist/` folder uses relative asset paths (`base: './'`) and hash routing (`HashRouter`), so it deploys cleanly to both GitHub Pages subdirectories and Vercel without 404 refresh issues.
