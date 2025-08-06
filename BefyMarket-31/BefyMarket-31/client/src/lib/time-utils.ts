import { format, addMinutes, isAfter, isBefore, parseISO } from "date-fns";

/**
 * Generates time slots in 15-minute intervals for appointment scheduling
 * @param startHour - Starting hour (24-hour format)
 * @param endHour - Ending hour (24-hour format)
 * @param interval - Interval in minutes (default: 15)
 * @returns Array of time strings in HH:MM format
 */
export function generateTimeSlots(
  startHour: number = 8,
  endHour: number = 18,
  interval: number = 15
): string[] {
  const slots: string[] = [];
  const startTime = new Date();
  startTime.setHours(startHour, 0, 0, 0);
  
  const endTime = new Date();
  endTime.setHours(endHour, 0, 0, 0);
  
  let currentTime = new Date(startTime);
  
  while (isBefore(currentTime, endTime)) {
    slots.push(format(currentTime, "HH:mm"));
    currentTime = addMinutes(currentTime, interval);
  }
  
  return slots;
}

/**
 * Calculates the end time for a service given start time and duration
 * @param startTime - Start time in HH:MM format
 * @param durationMinutes - Service duration in minutes
 * @returns End time in HH:MM format
 */
export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(":").map(Number);
  const startDate = new Date();
  startDate.setHours(hours, minutes, 0, 0);
  
  const endDate = addMinutes(startDate, durationMinutes);
  return format(endDate, "HH:mm");
}

/**
 * Checks if two time ranges overlap
 * @param start1 - Start time of first range (HH:MM)
 * @param end1 - End time of first range (HH:MM)
 * @param start2 - Start time of second range (HH:MM)
 * @param end2 - End time of second range (HH:MM)
 * @returns True if ranges overlap
 */
export function timeRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const parseTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };
  
  const startDate1 = parseTime(start1);
  const endDate1 = parseTime(end1);
  const startDate2 = parseTime(start2);
  const endDate2 = parseTime(end2);
  
  return (
    (isAfter(startDate1, startDate2) && isBefore(startDate1, endDate2)) ||
    (isAfter(endDate1, startDate2) && isBefore(endDate1, endDate2)) ||
    (isBefore(startDate1, startDate2) && isAfter(endDate1, endDate2)) ||
    (startDate1.getTime() === startDate2.getTime())
  );
}

/**
 * Finds available time slots for a service on a given date
 * @param workSchedule - Work schedule for the day
 * @param existingAppointments - Existing appointments for the day
 * @param serviceDuration - Duration of the service in minutes
 * @param breaks - Break times during the day
 * @returns Array of available time slots
 */
export function findAvailableSlots(
  workSchedule: { startTime: string; endTime: string } | null,
  existingAppointments: Array<{ startTime: string; endTime: string; serviceId: string }>,
  serviceDuration: number,
  breaks: Array<{ startTime: string; endTime: string }> = []
): string[] {
  if (!workSchedule) return [];
  
  const allSlots = generateTimeSlots();
  const availableSlots: string[] = [];
  
  // Filter slots within work hours
  const workStartMinutes = timeToMinutes(workSchedule.startTime);
  const workEndMinutes = timeToMinutes(workSchedule.endTime);
  
  for (const slot of allSlots) {
    const slotMinutes = timeToMinutes(slot);
    const serviceEndTime = calculateEndTime(slot, serviceDuration);
    const serviceEndMinutes = timeToMinutes(serviceEndTime);
    
    // Check if slot is within work hours
    if (slotMinutes < workStartMinutes || serviceEndMinutes > workEndMinutes) {
      continue;
    }
    
    // Check if slot conflicts with breaks
    const conflictsWithBreak = breaks.some(breakTime =>
      timeRangesOverlap(slot, serviceEndTime, breakTime.startTime, breakTime.endTime)
    );
    
    if (conflictsWithBreak) continue;
    
    // Check if slot conflicts with existing appointments
    const conflictsWithAppointment = existingAppointments.some(appointment =>
      timeRangesOverlap(slot, serviceEndTime, appointment.startTime, appointment.endTime)
    );
    
    if (!conflictsWithAppointment) {
      availableSlots.push(slot);
    }
  }
  
  return availableSlots;
}

/**
 * Converts time string to minutes since midnight
 * @param time - Time in HH:MM format
 * @returns Minutes since midnight
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Converts minutes since midnight to time string
 * @param minutes - Minutes since midnight
 * @returns Time in HH:MM format
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}

/**
 * Validates if a time slot can accommodate multiple clients for group services
 * @param timeSlot - The time slot to check
 * @param serviceDuration - Duration of the service
 * @param maxClients - Maximum number of clients allowed
 * @param existingBookings - Existing bookings for the same service
 * @returns Object with availability info
 */
export function checkGroupServiceAvailability(
  timeSlot: string,
  serviceDuration: number,
  maxClients: number,
  existingBookings: Array<{ startTime: string; serviceId: string; clientCount?: number }>
): { available: boolean; remainingSlots: number } {
  const serviceEndTime = calculateEndTime(timeSlot, serviceDuration);
  
  // Count existing bookings for this time slot and service
  const conflictingBookings = existingBookings.filter(booking =>
    timeRangesOverlap(timeSlot, serviceEndTime, booking.startTime, calculateEndTime(booking.startTime, serviceDuration))
  );
  
  const usedSlots = conflictingBookings.reduce((total, booking) => 
    total + (booking.clientCount || 1), 0
  );
  
  const remainingSlots = maxClients - usedSlots;
  
  return {
    available: remainingSlots > 0,
    remainingSlots: Math.max(0, remainingSlots)
  };
}

/**
 * Formats duration in minutes to human-readable string
 * @param minutes - Duration in minutes
 * @returns Formatted duration string
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `${mins}min`;
  }
  
  if (mins === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${mins}min`;
}

/**
 * Calculates total service time including preparation and cleanup
 * @param serviceDuration - Service duration in minutes
 * @param preparationTime - Preparation time in minutes
 * @param cleanupTime - Cleanup time in minutes
 * @returns Total time needed in minutes
 */
export function calculateTotalServiceTime(
  serviceDuration: number,
  preparationTime: number = 0,
  cleanupTime: number = 0
): number {
  return serviceDuration + preparationTime + cleanupTime;
}

/**
 * Gets business days in a week (Monday to Saturday by default)
 * @returns Array of day names
 */
export function getBusinessDays(): string[] {
  return ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
}

/**
 * Checks if a given time is during business hours
 * @param time - Time to check in HH:MM format
 * @param workSchedule - Work schedule with start and end times
 * @returns True if time is during business hours
 */
export function isDuringBusinessHours(
  time: string,
  workSchedule: { startTime: string; endTime: string } | null
): boolean {
  if (!workSchedule) return false;
  
  const timeMinutes = timeToMinutes(time);
  const startMinutes = timeToMinutes(workSchedule.startTime);
  const endMinutes = timeToMinutes(workSchedule.endTime);
  
  return timeMinutes >= startMinutes && timeMinutes < endMinutes;
}
