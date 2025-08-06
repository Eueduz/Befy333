import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertServiceSchema, insertWorkScheduleSchema, insertBreakTimeSchema, insertAppointmentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);

  // Services API routes
  app.get("/api/services", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const services = await storage.getServicesByProfessional(req.user.id);
      res.json(services);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService({
        ...validatedData,
        professionalId: req.user.id,
      });
      
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/services/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const serviceId = req.params.id;
      const existingService = await storage.getService(serviceId);
      
      if (!existingService || existingService.professionalId !== req.user.id) {
        return res.status(404).json({ message: "Service not found" });
      }

      const validatedData = insertServiceSchema.partial().parse(req.body);
      const updatedService = await storage.updateService(serviceId, validatedData);
      
      res.json(updatedService);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const serviceId = req.params.id;
      const existingService = await storage.getService(serviceId);
      
      if (!existingService || existingService.professionalId !== req.user.id) {
        return res.status(404).json({ message: "Service not found" });
      }

      const deleted = await storage.deleteService(serviceId);
      res.json({ success: deleted });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Work Schedules API routes
  app.get("/api/work-schedules", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const schedules = await storage.getWorkSchedulesByProfessional(req.user.id);
      res.json(schedules);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/work-schedules", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertWorkScheduleSchema.parse(req.body);
      const schedule = await storage.createWorkSchedule({
        ...validatedData,
        professionalId: req.user.id,
      });
      
      res.status(201).json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Break Times API routes
  app.get("/api/work-schedules/:scheduleId/breaks", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const scheduleId = req.params.scheduleId;
      const schedule = await storage.getWorkSchedulesByProfessional(req.user.id);
      const userSchedule = schedule.find(s => s.id === scheduleId);
      
      if (!userSchedule) {
        return res.status(404).json({ message: "Schedule not found" });
      }
      
      const breaks = await storage.getBreakTimesByWorkSchedule(scheduleId);
      res.json(breaks);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/work-schedules/:scheduleId/breaks", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const scheduleId = req.params.scheduleId;
      const schedule = await storage.getWorkSchedulesByProfessional(req.user.id);
      const userSchedule = schedule.find(s => s.id === scheduleId);
      
      if (!userSchedule) {
        return res.status(404).json({ message: "Schedule not found" });
      }

      const validatedData = insertBreakTimeSchema.parse(req.body);
      const breakTime = await storage.createBreakTime({
        ...validatedData,
        workScheduleId: scheduleId,
      });
      
      res.status(201).json(breakTime);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Appointments API routes
  app.get("/api/appointments", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const date = req.query.date as string;
      let appointments;
      
      if (req.user.userType === 'professional') {
        appointments = await storage.getAppointmentsByProfessional(req.user.id, date);
      } else {
        appointments = await storage.getAppointmentsByClient(req.user.id);
      }
      
      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment({
        ...validatedData,
        professionalId: req.user.id,
      });
      
      res.status(201).json(appointment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const appointmentId = req.params.id;
      const existingAppointment = await storage.getAppointment(appointmentId);
      
      if (!existingAppointment || 
          (req.user.userType === 'professional' && existingAppointment.professionalId !== req.user.id) ||
          (req.user.userType === 'client' && existingAppointment.clientId !== req.user.id)) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      const validatedData = insertAppointmentSchema.partial().parse(req.body);
      const updatedAppointment = await storage.updateAppointment(appointmentId, validatedData);
      
      res.json(updatedAppointment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Statistics endpoints for dashboard cards
  app.get("/api/stats/appointments", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const appointments = await storage.getAppointmentsByProfessional(req.user.id);
      const confirmed = appointments.filter(a => a.status === 'confirmed').length;
      const pending = appointments.filter(a => a.status === 'pending').length;
      
      res.json({ confirmed, pending });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/stats/services", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.userType !== 'professional') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const services = await storage.getServicesByProfessional(req.user.id);
      const total = services.length;
      const promotional = services.filter(s => (s.discount || 0) > 0).length;
      const averagePrice = services.length > 0 
        ? services.reduce((sum, s) => sum + parseFloat(s.price), 0) / services.length
        : 0;
      
      res.json({ 
        total, 
        promotional, 
        averagePrice: Math.round(averagePrice) 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
