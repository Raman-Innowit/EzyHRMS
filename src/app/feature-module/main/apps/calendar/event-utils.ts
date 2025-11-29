import { EventInput } from '@fullcalendar/core';

let eventGuid = 0;
export function createEventId() {
  return String(eventGuid++);
}

// Initialize with an empty array (No static events)
export const INITIAL_EVENTS: EventInput[] = [];
