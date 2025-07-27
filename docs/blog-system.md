# Blog System Documentation

## Overview

The blog system allows administrators to upload PDF files, convert them to HTML, preview the content, and publish them to subscribers via email.

## Features

### Admin Blog Management (`/admin/blog`)
- **PDF Upload**: Upload PDF files through a drag-and-drop interface
- **PDF to HTML Conversion**: Automatically convert PDF content to HTML using pdf-parse
- **Content Preview**: Preview the converted HTML content before publishing
- **Post Metadata**: Set title, slug, and summary for each post
- **Publishing**: Save posts to the database and send email notifications to subscribers

### Public Blog Pages
- **Blog Index** (`/blog`): Display all published blog posts
- **Individual Post** (`/blog/[slug]`): Display individual blog posts with full content
- **PDF Download**: Provide links to download the original PDF files

## Database Schema

### Posts Table
```sql
CREATE TABLE public.posts (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  title text,
  slug text,
  summary text,
  content_html text,
  file_url text,
  CONSTRAINT posts_pkey PRIMARY KEY (id)
);
```

### Subscribers Table
```sql
CREATE TABLE public.subscribers (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  email text,
  confirmed boolean,
  CONSTRAINT subscribers_pkey PRIMARY KEY (id)
);
```

## API Endpoints

### Convert PDF to HTML
- **POST** `/api/blog/convert-pdf`
- **Body**: FormData with file, title, slug, summary
- **Response**: HTML content and file URL

### Publish Post
- **POST** `/api/blog/publish`
- **Body**: JSON with title, slug, summary, content_html, file_url
- **Response**: Success status and subscriber count

### Get All Posts
- **GET** `/api/blog/posts`
- **Response**: Array of posts with metadata

### Get Individual Post
- **GET** `/api/blog/posts/[slug]`
- **Response**: Full post data

## Email Notifications

When a post is published, the system:
1. Fetches all confirmed subscribers from the database
2. Sends personalized email notifications with:
   - Post title and summary
   - Link to read the full post
   - Professional email template

## File Storage

PDF files are stored in Supabase Storage under the `documents` bucket in the `blog-pdfs/` folder.

## Dependencies

- `pdf-parse`: For converting PDF content to text
- `nodemailer`: For sending email notifications
- `@supabase/supabase-js`: For database and storage operations

## Environment Variables

Make sure these environment variables are configured:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: For email sending
- `EMAIL_FROM_NAME`, `EMAIL_FROM_ADDRESS`: For email sender information
- `BASE_URL`: For generating post URLs in emails

## Usage Workflow

1. **Access**: Navigate to `/admin/tools` and click "Gestionar Blog"
2. **Upload**: Select a PDF file and fill in post metadata
3. **Convert**: Click "Convertir PDF a HTML" to process the file
4. **Preview**: Review the converted content in the preview section
5. **Publish**: Click "Publicar y Enviar a Suscriptores" to save and notify subscribers
6. **Monitor**: Check the success message and subscriber count

## Security Considerations

- Only authenticated admin users can access the blog management page
- PDF files are validated and stored securely in Supabase Storage
- Email addresses are validated before sending notifications
- SQL injection is prevented through Supabase's parameterized queries 