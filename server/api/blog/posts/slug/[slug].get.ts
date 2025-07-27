import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug')
    if (!slug) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Slug is required'
      })
    }

    const supabase = await serverSupabaseClient(event)
    
    const { data: post, error } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        throw createError({
          statusCode: 404,
          statusMessage: 'Post not found'
        })
      }
      console.error('Database error:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error fetching post'
      })
    }

    return {
      success: true,
      data: post
    }

  } catch (error: any) {
    console.error('Error fetching post by slug:', error)
    
    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching post'
    })
  }
}) 