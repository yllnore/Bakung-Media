<div align="center">
  <img src="docs/readme/banner.png" alt="Bakung Media Banner" width="100%" />

  <br />
  <br />

  <img src="docs/readme/logo.png" alt="Bakung Media Logo" width="120" />

  # Bakung Media
  **A Premium Digital News Portal & Serverless CMS Architecture**

  [![Next.js](https://img.shields.io/badge/Next.js-16.2.4-black?style=flat-square&logo=next.js)](https://nextjs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-Database%20%7C%20Auth%20%7C%20Storage-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
  [![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%7C%20OpenNext-F38020?style=flat-square&logo=cloudflare)](https://workers.cloudflare.com/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
</div>

<br />

## 📖 Overview

**Bakung Media** is a modern, high-performance digital news portal built with a serverless-first architecture. It features a public-facing editorial website optimized for speed and SEO, coupled with a robust internal Content Management System (CMS) designed for editorial teams.

The project leverages the power of **Next.js App Router**, seamlessly integrated with **Supabase** for PostgreSQL database, Authentication, and Object Storage, and is deployed globally on the edge using **Cloudflare Workers** via OpenNext.

---

## ✨ Main Features

### 🗞️ Public Portal
- **Server-Side Rendered (SSR) & Dynamic Routing**: Always serves fresh, SEO-friendly content.
- **Editorial Design System**: Premium, typography-focused UI tailored for reading experiences.
- **Dynamic Categorization**: Real-time filtering by topics (*Nasional, Daerah, Ekonomi, Teknologi, Lifestyle, Opini*).
- **View Counters & Popularity**: Tracks article engagement to dynamically generate "Trending" sections.
- **Responsive & Accessible**: Fluid layouts adapting to all screen sizes.

### 🛡️ Admin CMS (Dashboard Manggala)
- **Role-Based Authentication**: Secured via Supabase Auth (Admin/Editor roles).
- **Rich Text Editing**: Powered by Tiptap for seamless content creation.
- **Media Library**: Direct integration with Supabase Storage for image uploads and management.
- **Audit Logging**: Automated tracking of all CMS activities (Create, Update, Delete) for accountability.
- **Dashboard Analytics**: Real-time overview of publication statuses, drafts, and recent activities.

---

## 🛠️ Tech Stack

### Frontend & Core
- **Framework**: [Next.js 16.2.4](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations**: [GSAP](https://gsap.com/) & [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Editor**: [Tiptap](https://tiptap.dev/)

### Backend & Infrastructure
- **Database**: [Supabase PostgreSQL](https://supabase.com/database)
- **Authentication**: [Supabase Auth](https://supabase.com/auth)
- **Storage**: [Supabase Storage](https://supabase.com/storage)
- **Deployment**: [Cloudflare Workers](https://workers.cloudflare.com/) (via OpenNext)
- *(Note: A legacy NestJS implementation exists in the `/backend` directory, but the architecture has been modernized to a direct Supabase serverless integration).*

---

## 📂 Folder Structure

```text
bakung-media/
├── docs/                     # Documentation and visual assets
│   └── readme/
├── frontend/                 # Main Next.js Application
│   ├── src/
│   │   ├── app/              # Next.js App Router (Public & Admin routes)
│   │   ├── components/       # Reusable UI components
│   │   ├── lib/              # Core logic, Supabase clients (admin-api, public-api)
│   │   └── styles/           # Global CSS and Tailwind directives
│   ├── scripts/              # Utility scripts for database seeding/population
│   ├── public/               # Static assets
│   ├── wrangler.jsonc        # Cloudflare Workers configuration
│   └── package.json
└── backend/                  # Legacy NestJS API (Deprecated in favor of full Supabase)
```

---

## 📸 Previews

### Public Portal
<img src="docs/readme/preview-home.png" alt="Bakung Media Homepage" width="100%" style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" />

### Admin CMS Dashboard
<img src="docs/readme/preview-admin.png" alt="Admin Dashboard" width="100%" style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" />

---

## 🚀 Installation & Local Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- A Supabase Project (Database, Auth, Storage configured)

### 1. Clone the repository
```bash
git clone https://github.com/yllnore/Bakung-Media.git
cd Bakung-Media/frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the `frontend` directory based on your Supabase configuration:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Site URLs
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the public portal and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the CMS.

---

## ☁️ Build & Deployment

This project is configured for edge deployment on Cloudflare Workers using OpenNext.

1. Authenticate with Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Build and Deploy:
   ```bash
   npm run deploy
   ```
*Ensure environment variables are configured in the Cloudflare Dashboard for the production worker (`bakung-media`).*

---

## 🔧 Troubleshooting

- **Articles not showing on Homepage**: Ensure the Next.js routes are rendering dynamically. The project utilizes `export const dynamic = "force-dynamic"` to bypass aggressive static caching. Also, check that the `status` column in Supabase is strictly `'published'`.
- **Media Upload Fails**: Verify that the Supabase Storage bucket (`media`) has the correct RLS (Row Level Security) policies allowing `INSERT` for authenticated users.

---

## 🔮 Future Improvements / Roadmap
- Implementation of full-text search utilizing Supabase's `tsvector`.
- User commenting system and engagement metrics.
- Automated newsletter integration.
- Advanced role-based access control (RBAC) separating "Editor" and "Author" privileges.

---

## ✍️ Credits
Developed and maintained by the **Bakung Media Technical Team**. Built with a focus on delivering high-quality journalistic content through modern, scalable web technologies.
