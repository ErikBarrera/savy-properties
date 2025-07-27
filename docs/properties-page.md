# Properties Page Documentation

## Overview

The properties page (`/properties`) displays a comprehensive listing of real estate properties from the Supabase database. It features advanced filtering, sorting, and both list and map view options.

## Features

### 1. Hero Section
- Consistent design with the main site
- Uses i18n translations for multilingual support
- Gradient background matching the brand colors

### 2. Advanced Filters
- **Search**: Text search across property name, description, and address
- **Location**: Filter by city, state, or neighborhood
- **Property Type**: House, apartment, condo, villa, land
- **Objective**: Sale, rent, or investment
- **Price Range**: Min/max price filters
- **Bedrooms/Bathrooms**: Minimum requirements
- **Sorting**: Newest, oldest, price low to high, price high to low

### 3. View Modes
- **List View**: Card-based grid layout
- **Map View**: Interactive map (placeholder for future implementation)

### 4. Property Cards
- High-quality property images
- Property details (bedrooms, bathrooms, square footage)
- Pricing in both USD and MXN
- Property type and objective badges
- Action buttons for viewing details and contacting agents

## Database Schema

The page uses the `properties` table with the following key fields:

```sql
- id: Primary key
- name: Property name
- description: Property description
- address, city, state, country: Location information
- latitude, longitude: Coordinates for map view
- bedrooms, bathrooms: Property specifications
- meters_sq, foot_sq: Square footage
- cost_min_usd, cost_public_usd: USD pricing
- cost_min_mxn, cost_public_mxn: MXN pricing
- parking: Number of parking spaces
- pets: Pet policy
- type: Property type (house, apartment, condo, villa, land)
- objective: Purpose (sale, rent, investment)
- status: Property status (active, inactive, sold, etc.)
```

## Components

### 1. useProperties Composable
Location: `composables/useProperties.ts`

Provides:
- Property fetching from Supabase
- Filtering and sorting logic
- Price formatting utilities
- Loading and error states

### 2. PropertyMap Component
Location: `components/PropertyMap.vue`

- Placeholder for map integration
- Ready for Google Maps or Mapbox implementation
- Accepts properties array and map configuration

## API Endpoints

### Seed Properties
`POST /api/properties/seed`

Adds sample properties to the database for testing. Includes:
- 6 diverse property types
- Various locations in Cancún and Playa del Carmen
- Different price ranges and objectives

## Styling

The page uses:
- TailwindCSS for styling
- Brand colors: `#01265B`, `#09015B`, `#01535B`
- Consistent with the main site design
- Responsive grid layouts
- Hover effects and transitions

## Internationalization

All text is internationalized using the `$t()` function:

```json
{
  "properties": {
    "badge": "Properties",
    "hero": {
      "title": "Find Your",
      "titleHighlight": "Dream Property",
      "subtitle": "Discover exclusive properties in Mexico's most desirable locations"
    },
    "filters": {
      "search": "Search properties...",
      "location": "Location",
      // ... more translations
    }
  }
}
```

## Future Enhancements

1. **Map Integration**: Implement Google Maps or Mapbox for interactive map view
2. **Property Details Page**: Individual property pages with full details
3. **Advanced Filters**: More filter options (amenities, year built, etc.)
4. **Saved Properties**: User favorites functionality
5. **Property Images**: Integration with the media table for actual property photos
6. **Contact Forms**: Direct contact forms for property inquiries
7. **Virtual Tours**: 360° property tours
8. **Mortgage Calculator**: Built-in mortgage calculation tools

## Usage

1. Navigate to `/properties`
2. Use filters to narrow down properties
3. Toggle between list and map views
4. Click on property cards for more details (future feature)
5. Use the seed endpoint to add sample data for testing

## Testing

To test the page with sample data:

```bash
# Add sample properties to the database
curl -X POST http://localhost:3000/api/properties/seed
```

This will add 6 sample properties with various types, locations, and price ranges for testing the filtering and display functionality. 