# Email System Setup

This document describes the email system setup for the Global Investments application.

## Overview

The email system uses:
- **Supabase** for storing email templates
- **Nodemailer** for sending emails
- **Handlebars** for template rendering
- **Nuxt API routes** for handling email requests

## Database Schema

Email templates are stored in the `email_templates` table with the following structure:

```sql
CREATE TABLE public.email_templates (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  subject text,
  title text,
  subtitle text,
  body text,
  signature text,
  name text,
  type text,
  user_type text,
  CONSTRAINT email_templates_pkey PRIMARY KEY (id)
);
```

## Setup Instructions

### 1. Environment Variables

Ensure the following environment variables are set in your `.env` file:

```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Email Configuration
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
EMAIL_FROM_NAME=Global Investments
EMAIL_FROM_ADDRESS=noreply@globalinvestments.com

# Application
BASE_URL=https://your-domain.com
```

### 2. Install Email Templates

Run the setup script to insert the email templates:

```bash
node scripts/setup-email-templates.js
```

Or manually execute the SQL in `database/email-templates.sql` in your Supabase SQL editor.

### 3. Available Email Templates

#### User Invitation Template (`user_invite`)

- **Type**: `user_invite`
- **Subject**: "Invitación al Portal de Administración - Global Investments"
- **Variables**: 
  - `{{first_name}}` - User's first name
  - `{{user_type}}` - User type (Admin, Agente, etc.)
  - `{{login_url}}` - Login URL (automatically generated)

## Usage

### Sending Emails via API

Send a POST request to `/api/emails`:

```javascript
const response = await fetch('/api/emails', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    type: 'user_invite',
    variables: {
      first_name: 'John',
      user_type: 'Admin'
    }
  })
})
```

### Frontend Components

#### UserInviteModal

The `UserInviteModal` component automatically sends invitation emails when users are invited:

```vue
<UserInviteModal
  :is-open="isInviteModalOpen"
  :user="userToInvite"
  @update:is-open="isInviteModalOpen = $event"
  @confirm="handleInviteConfirm"
/>
```

#### UserEditModal

The `UserEditModal` component sends invitation emails when creating new users.

## Email Template Variables

The system supports the following variables in email templates:

- `{{first_name}}` - User's first name
- `{{user_type}}` - User type
- `{{login_url}}` - Login URL (automatically generated)
- Any custom variables passed in the `variables` object

## Troubleshooting

### Common Issues

1. **Email template not found**: Ensure the template exists in the `email_templates` table
2. **SMTP connection failed**: Check your SMTP credentials and network connectivity
3. **Template rendering errors**: Verify Handlebars syntax in the template body

### Debugging

Enable console logging in the email API endpoint to debug issues:

```javascript
console.log('Email template found:', emailTemplate)
console.log('Sending email to:', email)
```

### Testing

Use the email test page at `/admin/email-test` to test email functionality.

## Security Considerations

- Email templates are stored in Supabase with proper access controls
- SMTP credentials should be kept secure in environment variables
- The email API endpoint validates input and handles errors gracefully 