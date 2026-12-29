# BikriKori – Community Buy & Sell Marketplace

**BikriKori** is a full-stack community marketplace where users can buy and sell pre-owned products. It provides a secure and user-friendly platform with verified sellers, moderated product listings, online payments, and role-based dashboards.

🌐 **Live Website:** [https://bikrikori-client.vercel.app](https://bikrikori-client.vercel.app)

## 🎯 Purpose

The purpose of BikriKori is to make buying and selling second-hand products easier, safer, and more organized. Users can explore products, purchase items securely, become sellers, and manage their marketplace activities through personalized dashboards.

## ✨ Key Features

### 👤 Authentication & Authorization

- Secure user authentication using Better Auth.
- Three roles: Admin, User (Buyer), and Seller.
- Role-based dashboard and protected routes.
- Seller registration and seller application workflow.
- Admin can directly promote eligible users to sellers.

### 🛍️ Marketplace

- Browse approved product listings.
- Explore products by category.
- View detailed product information.
- Advanced search, filtering, sorting, and pagination.
- Product condition and location information.
- Responsive product cards and listing details.

### 🏪 Seller Dashboard

- Create, edit, and delete product listings.
- Submit listings for admin approval.
- Manage product inventory.
- View sales and received orders.
- Update eligible order shipping status.
- View seller analytics and sales information.

### 🛒 Buyer Dashboard

- Browse and purchase products.
- Add and remove products from wishlist.
- Manage orders and track order status.
- Mark received orders as delivered.
- Submit reviews for delivered orders.
- Manage personal profile information.

### 🛡️ Admin Dashboard

- View platform statistics and analytics.
- Manage users and sellers.
- Approve or reject seller applications.
- Promote existing users to sellers.
- Ban or unban users.
- Approve or reject product listings.
- Manage categories, orders, transactions, and reviews.

### 💳 Payment Integration

- Secure online payment using Stripe.
- Server-side payment verification.
- Payment status tracking.
- Protection against duplicate payment processing.

### 🤖 AI Shopping Assistant

- Conversational shopping assistance.
- Recommend products based on actual marketplace listings.
- Help users find products by category, price, and location.
- Answer common questions about buying and selling.

### ⭐ Additional Features

- Wishlist functionality.
- Buyer reviews and seller ratings.
- In-app notifications.
- Monthly revenue and order analytics.
- Responsive design for mobile, tablet, and desktop.
- Loading states, error handling, and empty states.

## 🔐 Test Credentials

Use the following credentials to explore the different user roles.

| Role       | Email                                                             | Password      |
| ---------- | ----------------------------------------------------------------- | ------------- |
| Admin      | [cazewuqobi@mailinator.com](mailto:cazewuqobi@mailinator.com)     | A123456k      |
| Buyer/User | [rajowyh@mailinator.com](mailto:rajowyh@mailinator.com)           | &#x20;W14526j |
| Seller     | [gidogene@mailinator.com](mailto:gidogene@mailinator.com)  &#x20; | S12345r       |

> Replace these placeholders with your actual deployed test account credentials. Do not publish personal or production administrator credentials.

## 🛠️ Technologies & NPM Packages

### Frontend

**Core Technologies**

- Next.js 16.4.6 (App Router)
- React 19.3.0
- TypeScript
- Tailwind CSS 4

**UI Components & Styling**

- `@base-ui/react` – UI primitives
- `@shadcn/react` – UI components
- `shadcn` – Component management
- `class-variance-authority` – Component variants
- `tw-animate-css` – CSS animations
- `cn` – Class name utility

**Icons & Interactive Components**

- `lucide-react` – Icons
- `cmdk` – Command menu
- `embla-carousel-react` – Carousel
- `input-otp` – OTP input
- `react-day-picker` – Date picker
- `react-resizable-panels` – Resizable layouts

**Utilities & Data Visualization**

- `date-fns` – Date formatting and manipulation
- `recharts` – Charts and analytics
- `sweetalert2` – Alert and confirmation dialogs
- `shiki` – Syntax highlighting

**Authentication & Database**

- `better-auth` – Authentication
- `@better-auth/mongo-adapter` – MongoDB authentication adapter
- `mongodb` – MongoDB Node.js driver
- `@google/genai` – Google Gemini AI integration

### Backend

**Core Technologies**

- Node.js
- Express.js 5
- MongoDB

**Authentication & Security**

- `better-auth` – Authentication
- `@better-auth/mongo-adapter` – MongoDB adapter
- `jose` – JWT verification and cryptographic operations
- `cors` – Cross-origin resource sharing

**Database**

- `mongodb` – MongoDB Node.js driver

**Payment Integration**

- `stripe` – Stripe payment gateway

**AI Integration**

- `@google/genai` – Google Gemini API

**File Upload & Configuration**

- `multer` – File upload handling
- `dotenv` – Environment variable management

### Development Dependencies

**Frontend**

- `eslint` – Code linting
- `eslint-config-next` – Next.js ESLint configuration
- `typescript` – TypeScript support
- `@types/node` – Node.js type definitions
- `@types/react` – React type definitions
- `@types/react-dom` – React DOM type definitions
- `@tailwindcss/turbopack` – Tailwind CSS with Turbopack
- `babel-plugin-react-compiler` – React Compiler

**Backend**

- `nodemon` – Automatic server restart during development

### Tools & Services

- Vercel – Frontend deployment
- MongoDB Atlas – Database hosting
- Stripe – Online payment processing
- Google Gemini API – AI-powered shopping assistant
- Git & GitHub – Version control

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone [YOUR_GITHUB_REPOSITORY_URL]
cd BikriKori
```

### 2. Install Dependencies

Frontend:

```bash
cd web
npm install
```

Backend:

```bash
cd ../app
npm install
```

### 3. Configure Environment Variables

Create `.env.local` for the frontend and `.env` for the backend.

Add the required configuration values, such as:

- MongoDB connection string
- Better Auth secret and URL
- Frontend and backend API URLs
- Stripe secret and publishable keys
- Gemini API key
- Other required application configuration

### 4. Run the Application

Start the backend:

```bash
cd app
npm run dev
```

Start the frontend in another terminal:

```bash
cd web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📌 Project Highlights

BikriKori combines a modern marketplace interface with secure authentication, seller verification, online payments, AI-powered shopping assistance, and comprehensive admin controls.

**Built to make community buying and selling simple, secure, and convenient.**

---

**Developed as a full-stack marketplace project.**
