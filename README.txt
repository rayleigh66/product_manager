# Enterprise Product Archive System

## Project Overview
This is a React-based Single Page Application (SPA) for managing enterprise product archives, featuring a public/private style library, custom field configuration, and role-based access control.

## Deployment Instructions

### Prerequisites
- Node.js (v18+)
- Nginx or Apache (for production serving)

### Build Steps
1.  Install dependencies (if strictly using package.json, though this project currently uses ES Modules via CDN/ImportMap for simplicity).
2.  If migrating to a build tool (Vite/Webpack):
    ```bash
    npm install
    npm run build
    ```
3.  The output `dist` folder contains the static assets.

### Serving (Simple)
Since the project currently uses native ES Modules:
1.  Place the files (`index.html`, `index.tsx`) in a web server root.
2.  Ensure the server handles SPA routing (redirect 404s to index.html) if real routing is added later.
3.  Open `http://localhost` (or your domain).

## Database Configuration (Requirements)

Although the current version runs with mock data in-memory, a production deployment requires a relational database.

### Recommended Stack
- **Database**: PostgreSQL 14+ or MySQL 8.0+
- **ORM**: Prisma or TypeORM

### Schema Requirements

1.  **Users Table**
    - `id` (VARCHAR, PK): e.g., 'admin001'
    - `role_id` (VARCHAR, FK)
    - `name` (VARCHAR)
    - `email` (VARCHAR)
    - `phone` (VARCHAR)
    - `password_hash` (VARCHAR)

2.  **Roles Table**
    - `id` (VARCHAR, PK): 'admin', 'designer', 'viewer'
    - `permissions` (JSON): Stores capability flags (manage, edit, view)

3.  **Products Table**
    - `id` (UUID, PK)
    - `code` (VARCHAR, Unique)
    - `owner_id` (VARCHAR, FK -> Users.id)
    - `is_public` (BOOLEAN): Distinguishes Personal vs Public library
    - `published_at` (DATETIME, Nullable)
    - `attributes` (JSONB): Stores dynamic custom fields based on configuration
    - `images` (JSON/ARRAY): URLs to stored images

4.  **Field_Definitions Table**
    - `id` (UUID, PK)
    - `label` (VARCHAR)
    - `type` (ENUM): 'text', 'number', 'currency', 'select', etc.
    - `options` (JSON): For select/cascading types
    - `is_required` (BOOLEAN)

5.  **Collaboration_Tasks Table**
    - `id` (UUID, PK)
    - `product_id` (UUID, FK)
    - `assignee_id` (VARCHAR, FK)
    - `status` (ENUM): 'pending', 'approved', 'rejected'
    - `created_at` (DATETIME)

## Security Note
- Ensure all API endpoints validate the JWT token from the Authorization header.
- Passwords must be salted and hashed (e.g., bcrypt).
- Do not expose `is_public=false` products to unauthorized users via API.
