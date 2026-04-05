# Chatio Frontend

A production-quality Next.js 14 dashboard for managing unified messaging across LINE OA, Facebook Messenger, and Instagram DM.

## Features

- **Authentication**: Login and registration with JWT tokens
- **Unified Inbox**: View and respond to messages from all channels in one place
- **Channel Management**: Connect and manage LINE, Facebook, and Instagram channels
- **Automations**: Create rules to automatically respond to messages
- **Analytics**: Track messaging metrics and channel performance
- **Settings**: Profile, organization, API keys, and subscription management
- **Dark Mode**: Full light/dark mode support
- **Responsive Design**: Mobile-friendly interface

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom shadcn/ui inspired components
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Date Formatting**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file from the example:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your configuration:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

Build the application:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

## Project Structure

```
frontend/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx (overview)
│   │   ├── inbox/page.tsx
│   │   ├── channels/page.tsx
│   │   ├── automations/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── settings/page.tsx
│   │   └── layout.tsx
│   ├── layout.tsx
│   ├── page.tsx (redirect to login)
│   └── globals.css
├── components/
│   ├── ui/ (basic UI components)
│   ├── sidebar.tsx
│   ├── topbar.tsx
│   ├── channel-icon.tsx
│   └── theme-provider.tsx
├── lib/
│   ├── api.ts (API client and endpoints)
│   └── utils.ts (utility functions)
├── types/
│   └── index.ts (TypeScript types)
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── postcss.config.js
```

## API Integration

The frontend integrates with the FastAPI backend at `/api/v1/`. Key endpoints:

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get JWT token
- `GET /api/v1/auth/me` - Get current user

### Messages & Conversations
- `GET /api/v1/messages/conversations` - List conversations
- `GET /api/v1/messages/conversations/{id}` - Get conversation details
- `POST /api/v1/messages/{conversation_id}` - Send message
- `GET /api/v1/messages/{conversation_id}` - List messages

### Channels
- `GET /api/v1/channels` - List channels
- `POST /api/v1/channels` - Create channel
- `PATCH /api/v1/channels/{id}` - Update channel

### Automations
- `GET /api/v1/automations` - List automations
- `POST /api/v1/automations` - Create automation
- `PATCH /api/v1/automations/{id}` - Update automation
- `DELETE /api/v1/automations/{id}` - Delete automation

## Components

### UI Components

Located in `components/ui/`:
- **Button**: Primary, secondary, destructive, ghost, outline variants
- **Card**: Container with header, title, description, content, footer
- **Input**: Text input with validation styling
- **Avatar**: User avatar with initials fallback
- **Badge**: Status and category badges with multiple variants
- **Dialog**: Modal dialog with header, body, footer
- **Skeleton**: Loading skeleton placeholder

### Layout Components

- **Sidebar**: Navigation with user menu and logout
- **Topbar**: Header with title, notifications, theme toggle
- **ChannelIcon**: Branded icons for LINE, Facebook, Instagram

## Key Features

### Unified Inbox
- Real-time message polling every 30 seconds
- Separate conversation view with chat history
- Message sending with automatic UI updates
- Channel identification with color-coded icons

### Automations
- Create rules based on keywords or new conversations
- Set response messages and priority levels
- Edit and delete existing automations
- Visual display of trigger conditions

### Analytics
- Message volume trends over 7 days
- Response time analysis
- Channel breakdown with pie chart
- Key metrics: total messages, conversations, avg response time

### Settings
- Profile management
- Organization information display
- API key display and copy functionality
- Subscription and billing information
- Danger zone with account deletion option

## Styling

The project uses Tailwind CSS with custom configuration:
- Dark mode support via class strategy
- Custom colors for channel types (LINE green, Facebook blue, Instagram gradient)
- Responsive grid layouts
- Smooth transitions and animations

## Authentication Flow

1. User registers or logs in on auth pages
2. JWT token is stored in localStorage
3. Token is included in all API requests via axios interceptor
4. Dashboard layout redirects to login if no valid token
5. Logout clears token and redirects to login page

## Dark Mode

Theme toggling is managed via:
- Topbar theme button
- localStorage persistence
- document.documentElement.classList toggling
- Tailwind dark mode class support

## Error Handling

- API errors display in alert boxes
- Form validation with error messages
- Graceful fallbacks for failed data loads
- Loading states with skeleton placeholders

## Performance Optimizations

- Code splitting via Next.js automatic route-based splitting
- Image optimization (configured but unoptimized for development)
- Efficient polling with cleanup on component unmount
- Memoization potential for future optimization

## Future Enhancements

- Real-time updates via WebSocket instead of polling
- File upload and image handling
- Message search and filtering
- User roles and permissions
- Team collaboration features
- Advanced analytics and reporting
- Message templates
- Custom branding options

## Support

For issues or questions, refer to the backend API documentation or contact the development team.
