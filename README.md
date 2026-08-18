# Rang Sakhi Boutique


A mobile-first e-commerce platform for **Rang Sakhi**, a family-run Indian boutique offering handmade products, Goan dresses, and custom blouse stitching.


## 🚀 Features


- Mobile-first responsive storefront
- Product catalog & categories
- Search, filters & sorting
- Product details & image gallery
- Shopping cart
- Guest checkout
- Cash on Delivery
- Razorpay online payments
- WhatsApp product & cart ordering
- Customer order confirmation
- Email notifications
- Protected Admin Panel
- Product CRUD & image management
- Order management & status updates
- Store & payment settings


## 🛠️ Tech Stack


- React + TypeScript
- Vite
- TanStack Router
- TanStack Query
- Tailwind CSS
- Supabase Auth
- PostgreSQL
- Supabase Storage
- Razorpay
- Resend
- WhatsApp


## 📁 Project Structure



src/
├── components/        # Reusable UI & admin components
├── lib/               # Auth, database & server functions
├── integrations/      # Supabase integration
└── routes/            # Customer & admin routes


supabase/
└── migrations/        # Database migrations
🌐 Routes
Customer
/
/shop
/rang-sakhi
/goan-dresses
/blouse-stitching
/product/:slug
/cart
/checkout
/order-success
/about
/contact
/auth
Admin
/admin
/admin/products
/admin/products/new
/admin/products/:id
/admin/orders
/admin/orders/:id
/admin/settings
🗄️ Database

Supabase PostgreSQL is used for application data.

Main tables:

categories
products
orders
order_items
user_roles
admin_settings

Products are database-driven and should not be hardcoded in UI components.

🔐 Authentication

Supabase Auth handles authentication.

Admin access requires the authenticated user to have the admin role.

Login
  ↓
Supabase Auth
  ↓
Check admin role
  ↓
/admin

Never expose service-role keys or server secrets in frontend code.

💳 Payments

Supported payment methods:

Cash on Delivery
Razorpay Online Payment

Razorpay payment verification must happen server-side.

Never trust frontend payment-success responses or frontend-provided prices.

🖼️ Image Storage

Product and admin images use Supabase Storage.

Image
 ↓
Product Form
 ↓
Server Function
 ↓
Supabase Storage
 ↓
Image URL
 ↓
Database
⚙️ Environment Variables

Create a local .env file:

VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=


SUPABASE_SERVICE_ROLE_KEY=


RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=


RESEND_API_KEY=
BUSINESS_EMAIL=

Never commit .env or secret keys to GitHub.

🏃 Local Development
git clone <repository-url>
cd rang-sakhi-boutique
npm install
npm run dev

Open:

http://localhost:8080
🧪 Validation

Before pushing changes:

npm run lint
npm run build
git status
git diff
📱 Mobile Requirements

Primary target:

360px – 430px

Also support:

Tablet: 768px – 1024px
Desktop: 1280px+

Important:

No horizontal scrolling
Touch-friendly controls
2-column mobile product grid
Mobile bottom navigation
Mobile-friendly checkout
Optimized images
Lazy loading
👨‍💻 Development Guidelines
Reuse existing components and server functions.
Keep products and prices database-driven.
Avoid unnecessary dependencies.
Do not duplicate authentication logic.
Keep payment verification server-side.
Never expose secrets.
Test affected features locally before committing.
Run lint and build before pushing.
Prefer small, focused changes over large rewrites.
📌 Project Status

Core storefront and admin functionality are implemented.

Remaining production work should focus on final runtime testing, payment verification, email configuration, storage validation, security review, and mobile QA.

👨‍💻 Developer

Siddhant Shedge

Full Stack Developer | Next.js | Learning System Design and Product Engineering

Intern Developer — NetGains Technologies Pvt. Ltd.

IT — Vidyavardhini's College of Engineering and Technology (VCET), Maharashtra, India

GitHub: https://github.com/SiddhantShedge45

Built with ❤️ for Rang Sakhi Boutique.
