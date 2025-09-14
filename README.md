# Notes SaaS - Multi-Tenant Note Management Platform

A modern, full-stack SaaS application for note management built with Next.js, Prisma, and PostgreSQL. Features multi-tenant architecture, role-based access control, and subscription-based limitations.

## 🚀 Features

- **Multi-Tenant Architecture**: Complete tenant isolation with custom slugs
- **Role-Based Access Control**: ADMIN and MEMBER roles with different permissions
- **Subscription Plans**: FREE (3 notes limit) and PRO (unlimited) plans
- **User Management**: Admin-only user invitations and tenant upgrades
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Modern UI**: Built with Next.js 14 App Router and Tailwind CSS
- **Database Management**: PostgreSQL with Prisma ORM for type-safe database operations

## 🏗️ Architecture

### Tech Stack
- **Frontend & Backend**: Next.js 14 with App Router
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Authentication**: JWT with bcrypt
- **Styling**: Tailwind CSS
- **Deployment**: Vercel-ready

### Project Structure
```
frontend/
├── app/
│   ├── api/                    # API routes (integrated backend)
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── login/         # POST /api/auth/login
│   │   │   └── signup/        # POST /api/auth/signup
│   │   ├── notes/             # Note management
│   │   │   ├── route.js       # GET/POST /api/notes
│   │   │   └── [id]/route.js  # GET/PUT/DELETE /api/notes/[id]
│   │   ├── tenants/[slug]/    # Tenant-specific endpoints
│   │   │   ├── notes/         # GET/POST /api/tenants/[slug]/notes
│   │   │   ├── upgrade/       # POST /api/tenants/[slug]/upgrade
│   │   │   └── invite/        # POST /api/tenants/[slug]/invite
│   │   └── health/            # Health check endpoint
│   ├── dashboard/             # Dashboard page (protected)
│   ├── login/                 # Login page
│   ├── signup/                # Signup page
│   └── layout.js              # Root layout
├── components/                # React components
│   ├── InviteUserForm.jsx    # User invitation form
│   ├── NoteForm.jsx          # Note creation/editing
│   ├── NoteList.jsx          # Notes display
│   └── SubscriptionLimits.jsx # Plan limits display
├── lib/
│   ├── prisma.js             # Prisma client singleton
│   └── auth.js               # JWT middleware for API routes
├── prisma/
│   ├── schema.prisma         # Database schema
│   ├── migrations/           # Database migrations
│   └── seed.js              # Database seeding script
├── services/
│   └── api.js               # Frontend API client
└── utils/                   # Utility functions
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (we recommend Supabase)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd notes-saas/frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the frontend directory:

```env
# Database URLs
DATABASE_URL="postgresql://username:password@host:6543/database?pgbouncer=true"
DIRECT_URL="postgresql://username:password@host:5432/database"

# JWT Secret for authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

NODE_ENV="development"
```

### 4. Database Setup
```bash
# Run database migrations
npm run db:migrate

# Seed the database with test data
npm run db:seed
```

### 5. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 📊 Database Schema

### Models

#### Tenant
- `id`: Unique identifier
- `name`: Company/organization name
- `slug`: URL-friendly identifier
- `plan`: Subscription plan (FREE/PRO)

#### User
- `id`: Unique identifier  
- `email`: User email (unique)
- `password`: Hashed password
- `role`: User role (ADMIN/MEMBER)
- `tenantId`: Associated tenant

#### Note
- `id`: Unique identifier
- `title`: Note title
- `content`: Note content
- `userId`: Note creator
- `tenantId`: Associated tenant
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## 🔐 Authentication & Authorization

### Authentication Flow
1. User signs up with email/password and company name
2. System creates new tenant with FREE plan
3. User receives JWT token for subsequent requests
4. All API routes verify JWT tokens

### Role Permissions

#### MEMBER Users
- ✅ View own tenant's notes
- ✅ Create notes (up to plan limits)
- ✅ Edit/delete own notes
- ❌ Cannot invite users
- ❌ Cannot upgrade tenant plan

#### ADMIN Users
- ✅ All MEMBER permissions
- ✅ Unlimited note creation (bypasses plan limits)
- ✅ Invite new users to tenant
- ✅ Upgrade tenant to PRO plan
- ✅ Manage tenant settings

## 💰 Subscription Plans

### FREE Plan
- **Note Limit**: 3 notes per tenant
- **Users**: Unlimited (via admin invites)
- **Features**: Basic note management
- **Admin Override**: Admins can create unlimited notes even on FREE plan

### PRO Plan  
- **Note Limit**: Unlimited notes
- **Users**: Unlimited
- **Features**: All note management features
- **Upgrade**: Only admins can upgrade via `/api/tenants/[slug]/upgrade`

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user and tenant
- `POST /api/auth/login` - Authenticate user

### Notes Management
- `GET /api/notes` - Get user's notes
- `POST /api/notes` - Create new note
- `GET /api/notes/[id]` - Get specific note
- `PUT /api/notes/[id]` - Update note
- `DELETE /api/notes/[id]` - Delete note

### Tenant Management (Admin Only)
- `POST /api/tenants/[slug]/upgrade` - Upgrade to PRO plan
- `POST /api/tenants/[slug]/invite` - Invite new user

### Tenant-Specific Notes
- `GET /api/tenants/[slug]/notes` - Get tenant notes
- `POST /api/tenants/[slug]/notes` - Create note in tenant

## 🧪 Test Accounts

After running `npm run db:seed`, you can use these accounts:

### Acme Tenant (FREE Plan)
- **Admin**: `admin@acme.test` / `password`
- **Member**: `user@acme.test` / `password`

### Globex Tenant (FREE Plan)
- **Admin**: `admin@globex.test` / `password`  
- **Member**: `user@globex.test` / `password`

## 📝 Usage Examples

### 1. User Signup Flow
```javascript
// Create new tenant and user
POST /api/auth/signup
{
  "email": "john@company.com",
  "password": "securepassword",
  "tenantName": "My Company"
}
```

### 2. Admin Upgrading Tenant
```javascript
// Upgrade tenant to PRO plan (admin only)
POST /api/tenants/my-company/upgrade
Authorization: Bearer <jwt_token>
```

### 3. Creating Notes with Limits
```javascript
// Create note (respects plan limits)
POST /api/notes
Authorization: Bearer <jwt_token>
{
  "title": "Meeting Notes",
  "content": "Important discussion points..."
}
```

## 🚀 Deployment

### Vercel Deployment
1. Push code to GitHub repository
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Environment Variables for Production
```env
DATABASE_URL="your-production-database-url"
DIRECT_URL="your-production-direct-url" 
JWT_SECRET="your-production-jwt-secret"
NODE_ENV="production"
```

## 🛠️ Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production  
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed database with test data
npm run db:studio    # Open Prisma Studio
```

## 🔧 Development

### Adding New Features
1. Create API routes in `app/api/`
2. Update Prisma schema if needed
3. Run migrations: `npm run db:migrate`
4. Update frontend components
5. Test with different user roles

### Database Management
```bash
# View data in browser
npm run db:studio

# Reset database (caution: deletes all data)
npx prisma migrate reset --force

# Generate Prisma client after schema changes  
npx prisma generate
```

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Errors
- Verify `DATABASE_URL` and `DIRECT_URL` in `.env.local`
- Ensure database server is running
- Check firewall/network settings

#### JWT Token Issues
- Verify `JWT_SECRET` is set
- Check token expiration (default: 1 hour)
- Clear browser cookies/localStorage

#### Migration Errors
- Use `DIRECT_URL` for migrations (not pooled connection)
- Ensure database permissions are correct

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ using Next.js, Prisma, and modern web technologies.**