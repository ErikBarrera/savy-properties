import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required environment variables for Supabase')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    
    // Extract search parameters
    const {
      search = '',
      location = '',
      type = 'all',
      objective = 'all',
      minPrice = 0,
      maxPrice = 0,
      minPriceMXN = 0,
      maxPriceMXN = 0,
      minBedrooms = 0,
      minBathrooms = 0,
      sortBy = 'newest',
      page = 1,
      limit = 12,
      id = null,
      exclude = null
    } = query

    // Build the base query
    let propertiesQuery = supabase
      .from('properties')
      .select(`
        *,
        broker:profiles(id, full_name, email, phone),
        owner:clients(id, company, email, phone)
      `)
      .eq('status', 'Activa')

    // If specific ID is requested, get that property only
    if (id && id !== '') {
      propertiesQuery = propertiesQuery.eq('id', id)
    } else {
      // Apply search filter only if not requesting by ID
      if (search && search !== '') {
        propertiesQuery = propertiesQuery.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`)
      }
    }

    // Exclude specific property ID if provided
    if (exclude && exclude !== '') {
      propertiesQuery = propertiesQuery.neq('id', exclude)
    }

    // Apply location filter
    if (location && location !== '') {
      propertiesQuery = propertiesQuery.or(`city.ilike.%${location}%,state.ilike.%${location}%,neighborhood.ilike.%${location}%`)
    }

    // Apply property type filter
    if (type && type !== 'all') {
      propertiesQuery = propertiesQuery.eq('type', type)
    }

    // Apply objective filter
    if (objective && objective !== 'all') {
      propertiesQuery = propertiesQuery.eq('objective', objective)
    }

    // Apply price filters - handle both USD and MXN
    if (minPrice && Number(minPrice) > 0) {
      propertiesQuery = propertiesQuery.gte('cost_min_usd', Number(minPrice))
    }
    if (maxPrice && Number(maxPrice) > 0) {
      propertiesQuery = propertiesQuery.lte('cost_min_usd', Number(maxPrice))
    }
    
    // Apply MXN price filters if provided
    if (minPriceMXN && Number(minPriceMXN) > 0) {
      propertiesQuery = propertiesQuery.gte('cost_min_mxn', Number(minPriceMXN))
    }
    if (maxPriceMXN && Number(maxPriceMXN) > 0) {
      propertiesQuery = propertiesQuery.lte('cost_min_mxn', Number(maxPriceMXN))
    }

    // Apply bedroom filter
    if (minBedrooms && Number(minBedrooms) > 0) {
      propertiesQuery = propertiesQuery.gte('bedrooms', Number(minBedrooms))
    }

    // Apply bathroom filter
    if (minBathrooms && Number(minBathrooms) > 0) {
      propertiesQuery = propertiesQuery.gte('bathrooms', Number(minBathrooms))
    }

    // Apply sorting
    switch (sortBy) {
      case 'priceLow':
        propertiesQuery = propertiesQuery.order('cost_min_usd', { ascending: true })
        break
      case 'priceHigh':
        propertiesQuery = propertiesQuery.order('cost_min_usd', { ascending: false })
        break
      case 'oldest':
        propertiesQuery = propertiesQuery.order('created_at', { ascending: true })
        break
      case 'newest':
      default:
        propertiesQuery = propertiesQuery.order('created_at', { ascending: false })
        break
    }

    // Apply pagination
    const offset = (Number(page) - 1) * Number(limit)
    propertiesQuery = propertiesQuery.range(offset, offset + Number(limit) - 1)

    // Execute the query
    const { data: properties, error: propertiesError, count } = await propertiesQuery

    if (propertiesError) {
      throw propertiesError
    }

    // If no properties found, return empty result
    if (!properties || properties.length === 0) {
      return {
        properties: [],
        total: 0,
        page: Number(page),
        limit: Number(limit),
        totalPages: 0
      }
    }

    // Get media files for all properties
    const propertyIds = properties.map(p => p.id)
    const { data: mediaFiles, error: mediaError } = await supabase
      .from('media')
      .select('*')
      .in('property', propertyIds)
      .order('order', { ascending: true })

    if (mediaError) {
      console.error('Error fetching media files:', mediaError)
      // Continue without media files if there's an error
    }

    // Group media files by property
    const mediaByProperty: Record<number, Array<{
      id: number
      name: string
      type: string
      link: string
      order: number
    }>> = {}
    
    if (mediaFiles) {
      mediaFiles.forEach((media: any) => {
        if (!mediaByProperty[media.property]) {
          mediaByProperty[media.property] = []
        }
        
        // Get public URL for the media file
        const { data: { publicUrl } } = supabase.storage
          .from('properties')
          .getPublicUrl(media.link)

        mediaByProperty[media.property].push({
          id: media.id,
          name: media.name,
          type: media.type,
          link: publicUrl,
          order: media.order || 0
        })
      })
    }

    // Enhance properties with media files and format data
    const enhancedProperties = properties.map(property => {
      // Get the first image as the main image
      const mainImage = mediaByProperty[property.id]?.find((m: any) => m.type === 'photo') || null
      
      // Get all media files for this property
      const allMedia = mediaByProperty[property.id] || []

      return {
        ...property,
        mainImage: mainImage ? mainImage.link : null,
        media: allMedia,
        mediaCount: allMedia.length,
        imageCount: allMedia.filter((m: any) => m.type === 'photo').length,
        videoCount: allMedia.filter((m: any) => m.type === 'video').length,
        // Format prices
        formattedPriceUSD: property.cost_min_usd ? 
          new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
          }).format(property.cost_min_usd) : null,
        formattedPriceMXN: property.cost_min_mxn ? 
          new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
          }).format(property.cost_min_mxn) : null
      }
    })

    // Get total count for pagination
    let totalCount = count || 0
    if (!count) {
      // If count is not available, get it separately
      const { count: totalCountResult } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Activa')
      
      totalCount = totalCountResult || 0
    }

    return {
      properties: enhancedProperties,
      total: totalCount,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(totalCount / Number(limit))
    }

  } catch (error) {
    console.error('Error searching properties:', error)
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : 'Error searching properties'
    })
  }
}) 