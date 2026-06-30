# SecureAuth - Premium Next.js Authentication System

SecureAuth is a production-ready, full-stack authentication system built with Next.js (App Router), Prisma, Tailwind CSS, Framer Motion, and secure JWT-based HTTP-only cookies.

Designed with high-quality visual aesthetics, it includes security features like rate limiting, account lockout brute-force defense, session history tracking, password strength checks, email verification, and OAuth integrations.

---

## Technical Architecture & Tech Stack

### Frontend
- **React 19 & Next.js 15 (App Router)**: Utilizing state-of-the-art server components and modern route management.
- **TypeScript**: Strict compile-time checks.
- **Tailwind CSS**: Glassmorphism grids and premium responsive utilities.
- **Framer Motion**: Smooth entry transitions, floating alerts, and interactive button tactile feedback.
- **React Hook Form**: Performance-optimized client form handling.
- **Zod**: Declarative form-validation schema engine matching backend validation rules.
- **Lucide Icons**: Modern SVG indicators.

### Backend & Database
- **Next.js Route Handlers**: REST API services.
- **Prisma ORM**: Object-relational mapping with parameterized, SQL-injection-safe queries.
- **PostgreSQL**: Neon, Supabase, or local database deployment.
- **JWT Authentication**: Encoded using HTTP-only, secure, and Lax same-site cookie controls.
- **Bcrypt.js**: Salting and hashing passwords (salt factor of 12).
- **IP Rate Limiting**: Custom route limiters protecting signup, login, and reset paths.

---

## Project Structure

```text
src/
├── app/                  # Route entrypoints & Page handlers
│   ├── api/              # RESTful API handlers
│   │   ├── auth/         # Signup, login, logout, password resets, OAuth callbacks
│   │   └── profile/      # Profile update and account deletion
│   ├── dashboard/        # Authenticated metrics panel
│   ├── profile/          # User details settings panel
│   ├── layout.tsx        # HTML wrapper with Context Providers
│   ├── page.tsx          # Landing/Marketing page
│   └── not-found.tsx     # Custom 404 page
├── components/           # UI Elements
│   ├── ui/               # Reusable buttons, inputs, cards, loaders, toasts
│   ├── Background.tsx    # Technical grid particle background
│   ├── OAuthButtons.tsx  # Google & GitHub callback buttons
│   └── ThemeToggle.tsx   # Light / Dark controller
├── hooks/                # Custom utility hooks
├── lib/                  # Database, JWT, mailer, and rate-limiting modules
├── validations/          # Zod schema declarations
├── utils/                # Helpers (passwords, cookies, IP checks)
└── prisma/               # Schema configuration and migrations
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js**: v18.0.0 or higher (v22.x recommended)
- **NPM** or **Yarn**

### Installation Steps

1. **Clone/Navigate to project root**:
   ```bash
   cd nextjs-auth-system
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Provide your values for `DATABASE_URL` and `JWT_SECRET`. 

4. **Initialize Database Schema**:
   Run database migrations to initialize tables:
   ```bash
   npx prisma db push
   ```

5. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application!

---

## Developer Testing: Swapping to SQLite (No PostgreSQL Required)

If you don't have a PostgreSQL instance running locally and want to test the app instantly, you can switch Prisma to SQLite in **2 simple steps**:

1. Open `prisma/schema.prisma` and modify the `datasource` block:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```
2. Open your `.env` file and replace the `DATABASE_URL`:
   ```env
   DATABASE_URL="file:./dev.db"
   ```
3. Regenerate client and update schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
This will create a local SQLite file (`dev.db`) inside your `prisma/` folder and allow full database queries immediately.

---

## Production Deployment Checklist (Vercel)

SecureAuth is designed for immediate deployment to Vercel.

### 1. Database Setup
1. Provision a free PostgreSQL database on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the connection string.

### 2. Environment Variables on Vercel
Add the following key-value pairs in Vercel's project settings under **Environment Variables**:

| Variable Name | Description | Example |
|---|---|---|
| `DATABASE_URL` | Database connection link | `postgresql://user:pass@neon.tech/db` |
| `JWT_SECRET` | Secure key for tokens | *Generate via command below* |
| `NEXT_PUBLIC_APP_URL` | The live URL of your deployment | `https://your-app.vercel.app` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID *(optional)* | `xxx-google-client-id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Secret *(optional)* | `google-secret-key-xxx` |
| `GITHUB_CLIENT_ID` | GitHub OAuth Client ID *(optional)* | `github-client-id-xxx` |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth Secret *(optional)* | `github-secret-key-xxx` |

> Generate a robust `JWT_SECRET` using your local terminal:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
> ```

### 3. Vercel Build Command
Prisma Client must be generated during Vercel's build process. Update `package.json` build command to automatically generate the database client:
```json
"scripts": {
  "build": "prisma generate && next build"
}
```
*(This project has this configured by default).*




https://login-signup-page-advanced.vercel.app
