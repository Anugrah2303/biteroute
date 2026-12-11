# BiteRoute

A full-stack food delivery web app built with Next.js, TypeScript, MongoDB and Redux Toolkit.

- **Backend:** Next.js Route Handlers, Mongoose, NextAuth (credentials and Google), Zod, Razorpay, Nodemailer
- **Frontend:** Next.js App Router, React 18, Redux Toolkit, Tailwind CSS, Axios, react-hot-toast

---

## Features

**Customers**

- Register, log in, log out, Google sign-in
- Forgot password and reset password by email link
- Browse the menu, filter by category, search dishes
- Product page with gallery, sizes, extras and related dishes
- Cart drawer and cart page with quantity update and live totals
- Checkout with delivery area check, cash on delivery or Razorpay
- Order history and live in-app notifications
- Profile with picture upload and change password

**Admin**

- Dashboard with totals and recent orders
- CRUD for sliders (with AI generated banner text), categories, product options, products and delivery areas
- Order management with status updates that notify the customer
- User list, profile and change password

---

## Project Structure

```
biteroute/
├── src/
│   ├── app/
│   │   ├── api/              route handlers for every resource
│   │   ├── admin/            admin pages
│   │   ├── user/             customer dashboard pages
│   │   ├── login, register, forgot-password, reset-password/[token]
│   │   ├── menu, product/[id], cart, checkout
│   │   └── layout.tsx, page.tsx, globals.css
│   ├── components/
│   │   ├── layout/           Navbar, Footer, shells, providers
│   │   ├── ui/               Button, Input, Modal, Loader, ImageUploader
│   │   ├── home/             HeroSlider
│   │   ├── product/          ProductCard, ProductModal, ProductConfigurator
│   │   ├── cart/             CartDrawer, CartLine, OrderSummary
│   │   ├── admin/            CrudManager, ProductForm
│   │   ├── notification/     NotificationBell
│   │   ├── orders/           OrderCard, StatusBadge
│   │   └── profile/          ProfileForm, ChangePasswordForm
│   ├── constants/            limits and shared values
│   ├── enums/                role, order status, payment, notification
│   ├── helper/               AppError, apiResponse, withApi, session
│   ├── hooks/                useImageUpload, useDebounce
│   ├── interfaces/           shared TypeScript interfaces
│   ├── lib/                  db, auth, axios, mailer, razorpay
│   ├── models/               User, Slider, Category, ProductOption, Product,
│   │                         Cart, DeliveryArea, Order, Notification
│   ├── scripts/              seed.ts
│   ├── store/                configureStore, crud slice factory, slices
│   ├── types/                next-auth type augmentation
│   ├── utils/                format, pricing, notify, slugify, cart key
│   ├── validators/           zod schemas
│   └── middleware.ts         route protection
├── uploads/                  uploaded images (git-ignored)
├── .env.example
└── package.json
```

---

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

---

## Getting Started

```
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```
MONGO_URI=mongodb://127.0.0.1:27017/biteroute
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace_with_a_long_random_string
ADMIN_EMAIL=admin@biteroute.com
ADMIN_PASSWORD=Admin@123
```

Seed the admin user and sample menu (run once), then start the app:

```
npm run seed
npm run dev
```

Open `http://localhost:3000`.

### Try it

1. Register a customer account, or log in as the admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. As admin, open `/admin/delivery-areas` and check the seeded pincodes (380009, 380015, 380008).
3. As a customer, add dishes to the cart, open checkout and use one of those pincodes.
4. As admin, change the order status in `/admin/orders` and watch the customer notification appear.

---

## Environment Variables

| Variable                | Required         | Description                                                               |
| ----------------------- | ---------------- | ------------------------------------------------------------------------- |
| `MONGO_URI`             | Yes              | MongoDB connection string.                                                |
| `NEXTAUTH_URL`          | Yes              | Public URL of the app. Also used for password reset links.                |
| `NEXTAUTH_SECRET`       | Yes              | Secret that signs session tokens.                                         |
| `GOOGLE_CLIENT_ID`      | For Google login | OAuth client id.                                                          |
| `GOOGLE_CLIENT_SECRET`  | For Google login | OAuth client secret.                                                      |
| `RAZORPAY_KEY_ID`       | For online pay   | Razorpay key id.                                                          |
| `RAZORPAY_KEY_SECRET`   | For online pay   | Razorpay key secret, used to create orders and verify payments.           |
| `ANTHROPIC_API_KEY`     | For slider AI    | Key used by the slider text generator.                                    |
| `ANTHROPIC_MODEL`       | No               | Model used by the slider text generator.                                  |
| `SMTP_HOST`             | For real emails  | Without it, reset links are printed in the server console.                |
| `SMTP_PORT`             | No               | Defaults to `587`.                                                        |
| `SMTP_USER`, `SMTP_PASS`| No               | SMTP credentials.                                                         |
| `MAIL_FROM`             | No               | Sender address for emails.                                                |
| `ADMIN_EMAIL`           | No               | Used by `npm run seed`.                                                   |
| `ADMIN_PASSWORD`        | No               | Used by `npm run seed`.                                                   |

For Google login add `http://localhost:3000/api/auth/callback/google` as an authorised redirect URI in the Google console.

---

## Scripts

| Command         | Description                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Start the development server.            |
| `npm run build` | Create a production build.               |
| `npm start`     | Run the production build.                |
| `npm run seed`  | Create the admin user and sample data.   |

---

## REST API

Base path: `/api`. Every response uses this shape:

```
{ "success": true, "message": "Text", "data": {} }
```

Errors return `{ "success": false, "message": "Text" }`.

### Auth and profile

| Method | Endpoint                | Description                                  |
| ------ | ----------------------- | -------------------------------------------- |
| POST   | `/auth/register`        | Create an account.                           |
| POST   | `/auth/forgot-password` | Email a reset link.                          |
| POST   | `/auth/reset-password`  | Set a new password with the token.           |
| GET    | `/user/profile`         | Current user.                                |
| PUT    | `/user/profile`         | Update name, phone, picture and address.     |
| PUT    | `/user/password`        | Change password.                             |
| POST   | `/upload`               | Upload an image (field `file`, max 2 MB).    |

Sign in and out are handled by NextAuth at `/api/auth/*`.

### Catalog

| Method | Endpoint                  | Access | Description                                   |
| ------ | ------------------------- | ------ | --------------------------------------------- |
| GET    | `/sliders`                | Public | Active sliders. Add `?all=true` for all.      |
| POST   | `/sliders`                | Admin  | Create slider.                                |
| PUT    | `/sliders/:id`            | Admin  | Update slider.                                |
| DELETE | `/sliders/:id`            | Admin  | Delete slider.                                |
| POST   | `/sliders/generate`       | Admin  | AI banner title and subtitle from a prompt.  |
| GET    | `/categories`             | Public | List categories.                              |
| POST   | `/categories`             | Admin  | Create category.                              |
| PUT    | `/categories/:id`         | Admin  | Update category.                              |
| DELETE | `/categories/:id`         | Admin  | Delete category.                              |
| GET    | `/options`                | Public | List product options.                         |
| POST   | `/options`                | Admin  | Create option.                                |
| PUT    | `/options/:id`            | Admin  | Update option.                                |
| DELETE | `/options/:id`            | Admin  | Delete option.                                |
| GET    | `/products?category=&q=`  | Public | List products.                                |
| GET    | `/products/:id`           | Public | One product.                                  |
| GET    | `/products/:id/related`   | Public | Dishes from the same category.                |
| POST   | `/products`               | Admin  | Create product.                               |
| PUT    | `/products/:id`           | Admin  | Update product.                               |
| DELETE | `/products/:id`           | Admin  | Delete product.                               |
| GET    | `/delivery-areas`         | Public | List areas.                                   |
| GET    | `/delivery-areas/check`   | Public | Check a pincode with `?pincode=`.             |
| POST   | `/delivery-areas`         | Admin  | Create area.                                  |
| PUT    | `/delivery-areas/:id`     | Admin  | Update area.                                  |
| DELETE | `/delivery-areas/:id`     | Admin  | Delete area.                                  |

### Cart, orders and notifications

| Method | Endpoint                   | Description                                                 |
| ------ | -------------------------- | ----------------------------------------------------------- |
| GET    | `/cart`                    | My cart.                                                    |
| POST   | `/cart`                    | Add an item. Body: `productId`, `sizeLabel`, `optionIds`, `quantity`. |
| PUT    | `/cart`                    | Change quantity. Body: `itemId`, `quantity`.                |
| DELETE | `/cart`                    | Clear the cart.                                             |
| DELETE | `/cart/:itemId`            | Remove one item.                                            |
| GET    | `/cart/summary?pincode=`   | Re-priced cart with delivery fee and total.                 |
| GET    | `/orders`                  | My orders.                                                  |
| POST   | `/orders`                  | Place an order (`cod` or `razorpay`).                       |
| POST   | `/orders/verify`           | Verify a Razorpay payment signature.                        |
| GET    | `/notifications`           | My notifications and unread count.                          |
| PATCH  | `/notifications/read-all`  | Mark all as read.                                           |
| PATCH  | `/notifications/:id`       | Mark one as read.                                           |

### Admin

| Method | Endpoint             | Description                           |
| ------ | -------------------- | ------------------------------------- |
| GET    | `/admin/stats`       | Totals and recent orders.             |
| GET    | `/admin/users`       | All users.                            |
| GET    | `/admin/orders`      | All orders.                           |
| PATCH  | `/admin/orders/:id`  | Update status and notify the user.    |

---

## How It Works

1. **Auth:** NextAuth issues a JWT session. `middleware.ts` protects `/admin`, `/user`, `/cart` and `/checkout`, and keeps admins out of customer pages.
2. **Every API call** goes through `withApi`, which connects to the database, checks the session and role, validates input with Zod and turns errors into the standard response.
3. **Pricing is server-side.** Cart prices are recalculated from the database on every checkout summary and order. Client totals are never trusted.
4. **Checkout:** the pincode must match an active delivery area and the subtotal must meet its minimum order.
5. **Razorpay:** the server creates the payment order, the browser opens the Razorpay window, and `/orders/verify` checks the HMAC signature before marking the order paid and clearing the cart.
6. **Notifications:** created on registration, order placement, payment and every admin status change. The bell polls every 30 seconds.

---

## Security Notes

- Passwords are hashed with bcrypt.
- Reset tokens are stored as SHA-256 hashes and expire in 15 minutes.
- Blocked or deleted users are rejected on every protected request.
- Uploads use random file names, a type whitelist and a 2 MB limit.
- Payment signatures are compared in constant time.
- Change the default admin password and use a strong `NEXTAUTH_SECRET` before deploying.

---

## Deployment Notes

- Set all required environment variables on your host and run `npm run build` then `npm start`.
- Uploaded images are stored in `uploads/` on local disk. On hosts with temporary storage, move uploads to object storage such as S3 or Cloudinary.

---

## License

MIT
