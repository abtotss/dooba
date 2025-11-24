# Dooba Tasty Blends

A mobile-first website for a local Bauchi juice and pastry shop featuring WhatsApp ordering, CMS-editable menu, dietary filters, newsletter signup, and SEO optimization.

## Features

### Customer-Facing Features
- **Mobile-first responsive design** with citrus green and orange color palette
- **WhatsApp ordering integration** with prefilled cart messages
- **Searchable menu** with category tabs and dietary filters (Vegan, Dairy-free, Low-sugar, Immunity-boost)
- **Shopping cart** with quantity management and order notes
- **Newsletter signup** with 10% off first order incentive
- **Google Maps integration** with directions link
- **Sticky mobile CTA** for easy WhatsApp ordering
- **SEO optimized** with LocalBusiness and Menu structured data (JSON-LD)

### Admin Features
- **Admin dashboard** at `/admin` for menu management
- **CRUD operations** for menu items (create, read, update, delete)
- **Image management** via URL input
- **Dietary tag management** for filtering
- **Availability toggle** to mark items as unavailable
- **Featured items** selection for homepage display

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Wouter (routing)
- **Backend**: Express 4, tRPC 11, Node.js
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth (admin access)
- **UI Components**: shadcn/ui with Radix UI
- **Fonts**: Poppins (display), Inter (body)

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL database (provided by platform)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run database migrations:
   ```bash
   pnpm db:push
   ```

4. Seed the database with sample data:
   ```bash
   pnpm exec tsx seed-data.ts
   ```

5. Start the development server:
   ```bash
   pnpm dev
   ```

The website will be available at `http://localhost:3000`

## How to Update Content

### Update Menu Items

1. **Via Admin Dashboard** (Recommended):
   - Navigate to `/admin` and sign in
   - Click "Add Item" to create new menu items
   - Click the pencil icon to edit existing items
   - Click the trash icon to delete items
   - Toggle "Available" checkbox to mark items as in/out of stock

2. **Via Database**:
   - Access the database through the Management UI
   - Edit the `menuItems` table directly

### Update Business Information

Update business hours, contact info, and location:

1. **Via Database**:
   - Access the `businessInfo` table in the database
   - Update fields like `phone`, `whatsappNumber`, `address`, `hours`, etc.

2. **Via API** (for developers):
   - Use the `business.update` tRPC mutation (admin only)

### Update WhatsApp Number

The WhatsApp number is stored in the `businessInfo` table:

1. Go to Management UI → Database
2. Find the `businessInfo` table
3. Update the `whatsappNumber` field (format: `+2348031234567`)

### Update Hero Image

Hero images are referenced in menu items. To change featured images:

1. Upload new images to `client/public/images/`
2. Update the `imageUrl` field in menu items via admin dashboard
3. Or update the seed data in `seed-data.ts` and re-run

### Update Newsletter Settings

Newsletter subscribers are stored in the `newsletterSubscribers` table. To export subscribers:

1. Access the database via Management UI
2. Query the `newsletterSubscribers` table
3. Export to CSV for use with email marketing platforms (Mailchimp, Sendinblue, etc.)

## Project Structure

```
client/
  public/images/     - Product images
  src/
    pages/           - Page components (Home, Menu, AdminDashboard)
    components/      - Reusable UI components
    lib/trpc.ts      - tRPC client setup
server/
  db.ts              - Database query helpers
  routers.ts         - tRPC API endpoints
  menu.test.ts       - API tests
drizzle/
  schema.ts          - Database schema
  migrations/        - Database migration files
```

## Database Schema

### Tables

- **users**: Admin user accounts with role-based access
- **categories**: Menu categories (Fresh Juices, Smoothies, Pastries)
- **menuItems**: Individual products with pricing, images, dietary tags
- **newsletterSubscribers**: Email subscribers for marketing
- **businessInfo**: Business contact info, hours, location

## Testing

Run the test suite:

```bash
pnpm test
```

Tests cover:
- Menu item listing and filtering
- Dietary preference filters
- Search functionality
- Newsletter subscription
- Admin CRUD operations
- Authentication and authorization

## Deployment

1. Create a checkpoint:
   - Ensure all changes are saved
   - The system will create a checkpoint automatically

2. Publish the website:
   - Click the "Publish" button in the Management UI header
   - Your site will be deployed to `*.manus.space`

3. Custom domain (optional):
   - Go to Settings → Domains in Management UI
   - Add your custom domain and follow DNS instructions

## SEO Features

The website includes:

- **Meta tags**: Title, description, Open Graph tags
- **Structured data**: LocalBusiness and Menu schema (JSON-LD)
- **Semantic HTML**: Proper heading hierarchy and ARIA labels
- **Performance**: Lazy-loaded images, optimized assets
- **Mobile-friendly**: Responsive design with mobile-first approach

## Accessibility

- Keyboard navigable interface
- ARIA labels and roles
- WCAG AA color contrast compliance
- Alt text for all images
- Focus indicators for interactive elements

## Browser Support

Tested on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Images lazy-loaded for faster initial page load
- Optimized bundle size with code splitting
- Target Lighthouse mobile score: ≥ 90

## Support

For technical issues or questions:
- Check the Management UI → Dashboard for site status
- Review server logs in the Management UI
- Contact support at https://help.manus.im

## License

All rights reserved © 2024 Dooba Tasty Blends
