import { serverSupabaseClient } from '#supabase/server'

interface Post {
  id: number
  title: string
  slug: string
  summary: string
  content_html: string
  file_url: string | null
  image_url: string | null
  created_at: string
}

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Post ID is required'
      })
    }
    const formData = await readFormData(event)
    const title = formData.get('title') as string
    const summary = formData.get('summary') as string
    const content_html = formData.get('content_html') as string
    const file = formData.get('file') as File
    const image = formData.get('image') as File
    const removeFile = formData.get('remove_file') as string
    

    if (!title || !content_html) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Title and content are required'
      })
    }

    const supabase = await serverSupabaseClient(event) as any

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

    // Check if slug already exists (excluding current post) and make it unique
    while (true) {
      const { data: existingPost } = await supabase
        .from('posts')
        .select('id')
        .eq('slug', slug)
        .neq('id', id)
        .single()

      if (!existingPost) {
        break // Slug is unique
      }

      slug = `${originalSlug}-${counter}`
      counter++
    }

    // Get existing post to check if we need to update file_url and image_url
    const { data: existingPost, error: fetchError } = await supabase
      .from('posts')
      .select('file_url, image_url')
      .eq('id', id)
      .single()

    if (fetchError) {
      console.error('Error fetching existing post:', fetchError)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error updating post'
      })
    }

    let file_url: string | null = existingPost?.file_url || null
    let image_url: string | null = existingPost?.image_url || null
    
    // Handle file removal
    if (removeFile === 'true') {
      file_url = null
    }
    // Handle optional PDF file upload
    else if (file) {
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

    // Update post in database
    const { data: post, error: updateError } = await supabase
      .from('posts')
      .update({
        title,
        slug,
        summary,
        content_html,
        file_url,
        image_url
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Database error:', updateError)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error updating post'
      })
    }

    return {
      success: true,
      data: post,
      message: 'Post updated successfully'
    }

  } catch (error: any) {
    console.error('Error updating post:', error)
    
    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Error updating post'
    })
  }
}) 