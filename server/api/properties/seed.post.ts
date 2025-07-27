export default defineEventHandler(async (event) => {
  try {
    const { $supabase } = event.context
    
    const sampleProperties = [
      {
        name: "Luxury Beachfront Villa",
        description: "Stunning 4-bedroom villa with direct beach access, private pool, and panoramic ocean views. Perfect for families or as an investment property.",
        address: "Calle 15 Norte",
        street: "Calle 15 Norte",
        neighborhood: "Zona Hotelera",
        city: "Cancún",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "21.1619",
        longitude: "-86.8515",
        bedrooms: 4,
        bathrooms: 3,
        meters_sq: 250,
        foot_sq: 2690,
        meters_build: 200,
        foot_build: 2150,
        cost_min_usd: 850000,
        cost_public_usd: 850000,
        cost_min_mxn: 15000000,
        cost_public_mxn: 15000000,
        parking: 2,
        pets: "allowed",
        type: "villa",
        objective: "sale",
        status: "active"
      },
      {
        name: "Modern Downtown Condo",
        description: "Contemporary 2-bedroom condo in the heart of Cancún's downtown area. Walking distance to restaurants, shopping, and public transportation.",
        address: "Avenida Tulum 123",
        street: "Avenida Tulum",
        neighborhood: "Centro",
        city: "Cancún",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "21.1743",
        longitude: "-86.8466",
        bedrooms: 2,
        bathrooms: 2,
        meters_sq: 85,
        foot_sq: 915,
        meters_build: 75,
        foot_build: 807,
        cost_min_usd: 250000,
        cost_public_usd: 250000,
        cost_min_mxn: 4500000,
        cost_public_mxn: 4500000,
        parking: 1,
        pets: "not_allowed",
        type: "condo",
        objective: "sale",
        status: "active"
      },
      {
        name: "Investment Apartment Complex",
        description: "4-unit apartment building with excellent rental potential. Each unit has 2 bedrooms and generates consistent monthly income.",
        address: "Calle 20 Sur",
        street: "Calle 20 Sur",
        neighborhood: "Supermanzana 20",
        city: "Cancún",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "21.1589",
        longitude: "-86.8478",
        bedrooms: 8,
        bathrooms: 8,
        meters_sq: 320,
        foot_sq: 3444,
        meters_build: 280,
        foot_build: 3014,
        cost_min_usd: 1200000,
        cost_public_usd: 1200000,
        cost_min_mxn: 21000000,
        cost_public_mxn: 21000000,
        parking: 4,
        pets: "allowed",
        type: "apartment",
        objective: "investment",
        status: "active"
      },
      {
        name: "Family Home in Playa del Carmen",
        description: "Spacious 3-bedroom family home in a quiet residential area of Playa del Carmen. Large backyard and close to schools and parks.",
        address: "Calle 30 Norte",
        street: "Calle 30 Norte",
        neighborhood: "Colosio",
        city: "Playa del Carmen",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "20.6296",
        longitude: "-87.0739",
        bedrooms: 3,
        bathrooms: 2,
        meters_sq: 180,
        foot_sq: 1937,
        meters_build: 150,
        foot_build: 1615,
        cost_min_usd: 450000,
        cost_public_usd: 450000,
        cost_min_mxn: 8000000,
        cost_public_mxn: 8000000,
        parking: 2,
        pets: "allowed",
        type: "house",
        objective: "sale",
        status: "active"
      },
      {
        name: "Beachfront Rental Property",
        description: "Beautiful 2-bedroom beachfront property available for long-term rental. Fully furnished with modern amenities and stunning ocean views.",
        address: "Calle 12 Norte",
        street: "Calle 12 Norte",
        neighborhood: "Zona Hotelera",
        city: "Cancún",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "21.1625",
        longitude: "-86.8512",
        bedrooms: 2,
        bathrooms: 2,
        meters_sq: 120,
        foot_sq: 1292,
        meters_build: 100,
        foot_build: 1076,
        cost_min_usd: 3500,
        cost_public_usd: 3500,
        cost_min_mxn: 60000,
        cost_public_mxn: 60000,
        parking: 1,
        pets: "allowed",
        type: "apartment",
        objective: "rent",
        status: "active"
      },
      {
        name: "Development Land",
        description: "Prime development land in a growing area of Cancún. Zoned for residential development with excellent potential for multi-unit projects.",
        address: "Carretera Cancún-Tulum",
        street: "Carretera Cancún-Tulum",
        neighborhood: "Puerto Juárez",
        city: "Cancún",
        state: "Quintana Roo",
        country: "Mexico",
        latitude: "21.1800",
        longitude: "-86.8300",
        bedrooms: 0,
        bathrooms: 0,
        meters_sq: 2000,
        foot_sq: 21528,
        meters_build: 0,
        foot_build: 0,
        cost_min_usd: 800000,
        cost_public_usd: 800000,
        cost_min_mxn: 14000000,
        cost_public_mxn: 14000000,
        parking: 0,
        pets: "not_applicable",
        type: "land",
        objective: "investment",
        status: "active"
      }
    ]

    const { data, error } = await $supabase
      .from('properties')
      .insert(sampleProperties)
      .select()

    if (error) {
      throw error
    }

    return {
      success: true,
      message: `Successfully added ${data.length} sample properties`,
      properties: data
    }
  } catch (error) {
    console.error('Error seeding properties:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      error: error
    }
  }
}) 