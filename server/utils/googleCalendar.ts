import { createClient } from '@supabase/supabase-js'

export interface CalendarEventDetails {
  summary: string
  description: string
  start: {
    dateTime: string
    timeZone: string
  }
  end: {
    dateTime: string
    timeZone: string
  }
  attendees?: Array<{ email: string; responseStatus: string }>
  sendUpdates?: 'all' | 'externalOnly' | 'none'
}

export interface CalendarEventResponse {
  id: string
  htmlLink: string
  organizer: {
    email: string
  }
}

export const createGoogleCalendarEvent = async (
  eventDetails: CalendarEventDetails,
  providerToken: string
): Promise<CalendarEventResponse> => {
  const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${providerToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(eventDetails),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to create calendar event: ${error.error?.message || 'Unknown error'}`)
  }

  const event = await response.json()
  return {
    id: event.id,
    htmlLink: event.htmlLink,
    organizer: {
      email: event.organizer?.email || 'primary'
    }
  }
}

// Helper function to check if user has calendar access
export const checkCalendarAccess = async (
  providerToken: string
): Promise<boolean> => {
  try {
    if (!providerToken) {
      return false
    }

    // Try to list calendars to check access
    const response = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: {
        'Authorization': `Bearer ${providerToken}`,
      },
    })

    return response.ok
  } catch (error) {
    console.error('Error checking calendar access:', error)
    return false
  }
}

// Helper function to refresh Google token if needed
export const refreshGoogleToken = async (
  providerToken: string
): Promise<boolean> => {
  try {
    if (!providerToken) {
      return false
    }

    // Try to refresh the token by making a request
    const response = await fetch('https://www.googleapis.com/oauth2/v1/tokeninfo', {
      headers: {
        'Authorization': `Bearer ${providerToken}`,
      },
    })

    return response.ok
  } catch (error) {
    console.error('Error refreshing Google token:', error)
    return false
  }
} 