# M&K Store

M&K Store is an Arabic e-commerce web application built with Next.js, Prisma, and PostgreSQL. The website includes a product catalog, cart, checkout flow, order management, and an admin dashboard.

## Screenshot

### Home Page

![M&K Store Home Page](screenshots/home-page.png)

## Features

- Arabic RTL storefront interface
- Product listing and product details pages
- Shopping cart
- Checkout page
- Cash on delivery payment option
- InstaPay / wallet transfer option with sender number and payment proof upload
- Order creation and stock deduction
- Admin login page
- Admin dashboard for managing orders
- Order status updates
- Internal admin notes
- Optional Supabase Storage integration for product images
- Optional Google Sheets webhook integration for order syncing

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Supabase Storage optional
- Google Sheets webhook optional

## Project Structure

```text
M&K Store/
├── app/
├── components/
├── lib/
├── prisma/
├── public/
├── scripts/
├── sql/
├── screenshots/
├── package.json
├── README.md
├── .env.example
├── .env.postgres.example
└── setup-local-postgres.ps1
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Create PostgreSQL Database

Create a local PostgreSQL database:

```sql
CREATE DATABASE store_db;
```

### 3. Create Environment File

Copy `.env.postgres.example` to `.env`:

```powershell
copy .env.postgres.example .env
```

Then update your database connection string:

```env
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/store_db?schema=public"
NEXT_PUBLIC_STORE_NAME="M&K Store"

ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="change-this-password"
ADMIN_SESSION_SECRET="change-this-to-a-long-random-secret"
```

Optional integrations can be configured in `.env`:

```env
GOOGLE_SHEETS_WEBHOOK_URL=""
NEXT_PUBLIC_SUPABASE_URL=""
SUPABASE_SERVICE_ROLE_KEY=""
SUPABASE_STORAGE_BUCKET="product-images"
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

### 6. Seed the Database

```bash
npx prisma db seed
```

### 7. Run the Development Server

```bash
npm run dev
```

Open the app in your browser:

```text
http://localhost:3000
```

## Useful Commands

```bash
npm run check:env
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
npm run build
npm run start
```

## Windows Quick Setup

A PowerShell setup script is included for local PostgreSQL setup:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-local-postgres.ps1
```

## Environment Notes

The project can run without Google Sheets or Supabase configuration. These services are optional and only needed if you want order syncing or cloud image uploads.

Do not commit your `.env` file to GitHub.

## Payment Methods

The checkout supports:

- Cash on delivery
- InstaPay / wallet transfer

Transfer orders can include the sender number and payment proof image. These orders start with the `pending_payment_review` status.

## Google Sheets Webhook

The included Apps Script example can send order data to a Google Sheet with fields such as:

- Order ID
- Created At
- Customer Name
- Phone
- Address
- Status
- Payment Method
- Sender Number
- Payment Proof URL
- Total Amount
- Notes
- Items Summary
