import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  try {
    const formData = await readFormData(event)
    const title = formData.get('title') as string
    const summary = formData.get('summary') as string
    const content_html = formData.get('content_html') as string
    const file = formData.get('file') as File
    const image = formData.get('image') as File
    

    if (!title || !content_html) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Title and content are required'
      })
    }

    const supabase = await serverSupabaseClient(event)

    // Generate slug from title
    const generateSlug = (title: string) => {
      return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '') // Remove special characters except spaces and hyphens
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
        .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    }

    let slug = generateSlug(title)
    let counter = 1
    const originalSlug = slug

    // Check if slug already exists and make it unique
    while (true) {
      const { data: existingPost } = await supabase
        .from('posts')
        .select('id')
        .eq('slug', slug)
        .single()

      if (!existingPost) {
        break // Slug is unique
      }

      slug = `${originalSlug}-${counter}`
      counter++
    }
    
    let file_url = null
    let image_url = null
    
    // Handle optional PDF file upload
    if (file) {
      // Convert file to buffer
      const buffer = Buffer.from(await file.arrayBuffer())
      
      const timestamp = Date.now()
      const fileName = `${slug}-${timestamp}.pdf`
      const filePath = `blog-pdfs/${fileName}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, buffer, {
          contentType: 'application/pdf',
          cacheControl: '3600'
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        throw createError({
          statusCode: 500,
          statusMessage: 'Error uploading file to storage'
        })
      }

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath)
      
      file_url = publicUrl
    }

    // Handle optional image upload
    if (image) {
      const buffer = Buffer.from(await image.arrayBuffer())
      const timestamp = Date.now()
      const fileExt = image.name.split('.').pop()
      const fileName = `${slug}-${timestamp}.${fileExt}`
      const filePath = `blog-images/${fileName}`
      

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('blog-images')
        .upload(filePath, buffer, {
          contentType: image.type,
          cacheControl: '3600'
        })

      if (uploadError) {
        console.error('Image upload error:', uploadError)
        throw createError({
          statusCode: 500,
          statusMessage: 'Error uploading image to storage'
        })
      }

      const { data: { publicUrl } } = supabase.storage
        .from('blog-images')
        .getPublicUrl(filePath)
      
      image_url = publicUrl
    } 

    // Insert post into database
    const { data: post, error: insertError } = await (supabase as any)
      .from('posts')
      .insert({
        title,
        slug,
        summary,
        content_html,
        file_url,
        image_url
      })
      .select()
      .single()

    if (insertError) {
      console.error('Database error:', insertError)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error creating post'
      })
    }

    // Send email to subscribers if post is created successfully
    try {
      await $fetch('/api/emails', {
        method: 'POST',
        body: {
          type: 'blog_post',
          post_id: post.id,
          title: post.title,
          summary: post.summary,
          slug: post.slug
        }
      })
    } catch (emailError) {
      console.error('Error sending emails:', emailError)
      // Don't fail the post creation if email fails
    }

    return {
      success: true,
      data: post,
      message: 'Post created successfully'
    }

  } catch (error: any) {
    console.error('Error creating post:', error)
    
    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Error creating post'
    })
  }
}) 