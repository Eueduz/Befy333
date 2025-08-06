import { User, InsertUser, Service, InsertService, WorkSchedule, InsertWorkSchedule, BreakTime, InsertBreakTime, Appointment, InsertAppointment } from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

// Extended interface with all CRUD methods needed for the application
export interface IStorage {
  // Session store for authentication
  sessionStore: session.Store;
  
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Service methods
  getServicesByProfessional(professionalId: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService & { professionalId: string }): Promise<Service>;
  updateService(id: string, service: Partial<Service>): Promise<Service | undefined>;
  deleteService(id: string): Promise<boolean>;
  
  // Work schedule methods
  getWorkSchedulesByProfessional(professionalId: string): Promise<WorkSchedule[]>;
  createWorkSchedule(schedule: InsertWorkSchedule & { professionalId: string }): Promise<WorkSchedule>;
  updateWorkSchedule(id: string, schedule: Partial<WorkSchedule>): Promise<WorkSchedule | undefined>;
  deleteWorkSchedule(id: string): Promise<boolean>;
  
  // Break time methods
  getBreakTimesByWorkSchedule(workScheduleId: string): Promise<BreakTime[]>;
  createBreakTime(breakTime: InsertBreakTime & { workScheduleId: string }): Promise<BreakTime>;
  updateBreakTime(id: string, breakTime: Partial<BreakTime>): Promise<BreakTime | undefined>;
  deleteBreakTime(id: string): Promise<boolean>;
  
  // Appointment methods
  getAppointmentsByProfessional(professionalId: string, date?: string): Promise<Appointment[]>;
  getAppointmentsByClient(clientId: string): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment & { professionalId: string }): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private services: Map<string, Service>;
  private workSchedules: Map<string, WorkSchedule>;
  private breakTimes: Map<string, BreakTime>;
  private appointments: Map<string, Appointment>;
  public sessionStore: session.Store;

  constructor() {
    this.users = new Map();
    this.services = new Map();
    this.workSchedules = new Map();
    this.breakTimes = new Map();
    this.appointments = new Map();
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.name === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      phone: insertUser.phone ?? null,
      cpf: insertUser.cpf ?? null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Service methods
  async getServicesByProfessional(professionalId: string): Promise<Service[]> {
    return Array.from(this.services.values()).filter(
      service => service.professionalId === professionalId
    );
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(serviceData: InsertService & { professionalId: string }): Promise<Service> {
    const id = randomUUID();
    const service: Service = {
      ...serviceData,
      id,
      description: serviceData.description ?? null,
      discount: serviceData.discount ?? null,
      allowMultipleClients: serviceData.allowMultipleClients ?? null,
      maxClients: serviceData.maxClients ?? null,
      preparationTime: serviceData.preparationTime ?? null,
      cleanupTime: serviceData.cleanupTime ?? null,
      imageUrl: serviceData.imageUrl ?? null,
      isActive: serviceData.isActive ?? null,
      createdAt: new Date(),
    };
    this.services.set(id, service);
    return service;
  }

  async updateService(id: string, serviceData: Partial<Service>): Promise<Service | undefined> {
    const existing = this.services.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...serviceData };
    this.services.set(id, updated);
    return updated;
  }

  async deleteService(id: string): Promise<boolean> {
    return this.services.delete(id);
  }

  // Work schedule methods
  async getWorkSchedulesByProfessional(professionalId: string): Promise<WorkSchedule[]> {
    return Array.from(this.workSchedules.values()).filter(
      schedule => schedule.professionalId === professionalId
    );
  }

  async createWorkSchedule(scheduleData: InsertWorkSchedule & { professionalId: string }): Promise<WorkSchedule> {
    const id = randomUUID();
    const schedule: WorkSchedule = {
      ...scheduleData,
      id,
      isWorking: scheduleData.isWorking ?? null,
      startTime: scheduleData.startTime ?? null,
      endTime: scheduleData.endTime ?? null,
    };
    this.workSchedules.set(id, schedule);
    return schedule;
  }

  async updateWorkSchedule(id: string, scheduleData: Partial<WorkSchedule>): Promise<WorkSchedule | undefined> {
    const existing = this.workSchedules.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...scheduleData };
    this.workSchedules.set(id, updated);
    return updated;
  }

  async deleteWorkSchedule(id: string): Promise<boolean> {
    return this.workSchedules.delete(id);
  }

  // Break time methods
  async getBreakTimesByWorkSchedule(workScheduleId: string): Promise<BreakTime[]> {
    return Array.from(this.breakTimes.values()).filter(
      breakTime => breakTime.workScheduleId === workScheduleId
    );
  }

  async createBreakTime(breakTimeData: InsertBreakTime & { workScheduleId: string }): Promise<BreakTime> {
    const id = randomUUID();
    const breakTime: BreakTime = {
      ...breakTimeData,
      id,
    };
    this.breakTimes.set(id, breakTime);
    return breakTime;
  }

  async updateBreakTime(id: string, breakTimeData: Partial<BreakTime>): Promise<BreakTime | undefined> {
    const existing = this.breakTimes.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...breakTimeData };
    this.breakTimes.set(id, updated);
    return updated;
  }

  async deleteBreakTime(id: string): Promise<boolean> {
    return this.breakTimes.delete(id);
  }

  // Appointment methods
  async getAppointmentsByProfessional(professionalId: string, date?: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(
      appointment => appointment.professionalId === professionalId && 
        (!date || appointment.appointmentDate === date)
    );
  }

  async getAppointmentsByClient(clientId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(
      appointment => appointment.clientId === clientId
    );
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async createAppointment(appointmentData: InsertAppointment & { professionalId: string }): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...appointmentData,
      id,
      status: appointmentData.status ?? null,
      clientId: appointmentData.clientId ?? null,
      clientEmail: appointmentData.clientEmail ?? null,
      clientCpf: appointmentData.clientCpf ?? null,
      notes: appointmentData.notes ?? null,
      createdAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: string, appointmentData: Partial<Appointment>): Promise<Appointment | undefined> {
    const existing = this.appointments.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...appointmentData };
    this.appointments.set(id, updated);
    return updated;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    return this.appointments.delete(id);
  }
}

export const storage = new MemStorage();
