import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  loginSchema, 
  chatMessageSchema,
  paymentProofSchema,
  contactMessageSchema 
} from "@shared/schema";
import OpenAI from "openai";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG, JPEG, PNG files are allowed"));
    }
  },
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

// Brevo API configuration
const BREVO_API_KEY = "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";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  let currentUser: any = null;

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      const user = await storage.createUser(userData);
      currentUser = user;
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      currentUser = user;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    currentUser = null;
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json({ user: { ...currentUser, password: undefined } });
  });

  // Chat routes
  app.post("/api/chat/message", async (req, res) => {
    try {
      const { question } = chatMessageSchema.parse(req.body);
      
      // Check rate limiting for non-premium users
      if (currentUser && !currentUser.isPremium) {
        const today = new Date().toDateString();
        const userMessages = await storage.getChatHistory(currentUser.id);
        const todayMessages = userMessages.filter(msg => 
          msg.createdAt && new Date(msg.createdAt).toDateString() === today
        );
        
        if (todayMessages.length >= 5) {
          return res.status(429).json({ 
            message: "Daily question limit reached. Upgrade to Premium for unlimited questions." 
          });
        }
      }
      
      // the newest OpenAI model is "gpt-4o-mini" which was requested. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are Zeek, a helpful assistant for NUST (Namibian University of Science and Technology). Use your knowledge about universities and education to answer questions. If you're not sure about specific NUST information, say: 'I'm not sure about that specific detail, but you can check the NUST website or contact the university directly for the most up-to-date information.'"
          },
          {
            role: "user",
            content: question
          }
        ],
        temperature: 0.2,
      });

      const answer = response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
      
      // Save chat message
      const chatMessage = await storage.saveChatMessage(currentUser?.id, { question, answer });
      
      res.json({ answer, messageId: chatMessage.id });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Failed to process your question. Please try again." });
    }
  });

  app.get("/api/chat/history", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const messages = await storage.getChatHistory();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // Payment routes
  app.post("/api/payment/proof", upload.single("paymentProof"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Payment proof file is required" });
      }
      
      const { name, email } = paymentProofSchema.parse(req.body);
      
      const proof = await storage.savePaymentProof({
        name,
        email,
        fileName: req.file.originalname,
        filePath: req.file.path,
        userId: currentUser?.id,
      });
      
      // Send email notification to admins
      try {
        await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${BREVO_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: { email: "zeekbot@nust.na", name: "Zeek AI" },
            to: [
              { email: "ssnarib@outlook.com" },
              { email: "netuwete@gmail.com" }
            ],
            subject: "New Payment Proof Submitted - Zeek AI",
            textContent: `New payment proof submitted:
            
Name: ${name}
Email: ${email}
File: ${req.file.originalname}
Submission Date: ${new Date().toLocaleString()}

Please review and approve the payment in the admin dashboard.`,
          }),
        });
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
      }
      
      res.json({ message: "Payment proof submitted successfully", proofId: proof.id });
    } catch (error) {
      console.error("Payment proof error:", error);
      res.status(500).json({ message: "Failed to submit payment proof" });
    }
  });

  app.get("/api/payment/proofs", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const proofs = await storage.getPaymentProofs();
      res.json(proofs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payment proofs" });
    }
  });

  app.patch("/api/payment/proof/:id", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updatePaymentStatus(id, status);
      res.json({ message: "Payment status updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update payment status" });
    }
  });

  // Contact routes
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = contactMessageSchema.parse(req.body);
      
      await storage.saveContactMessage(contactData);
      
      // Send email using Brevo
      try {
        await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${BREVO_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: { email: "zeekbot@nust.na", name: "Zeek Contact Form" },
            to: [
              { email: "ssnarib@outlook.com" },
              { email: "netuwete@gmail.com" }
            ],
            subject: "New Contact Message from Zeek",
            textContent: `New contact message received:
            
Name: ${contactData.name}
Email: ${contactData.email}
Message: ${contactData.message}

Sent at: ${new Date().toLocaleString()}`,
          }),
        });
      } catch (emailError) {
        console.error("Failed to send contact email:", emailError);
      }
      
      res.json({ message: "Message sent successfully" });
    } catch (error) {
      console.error("Contact error:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get("/api/contact/messages", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch contact messages" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const users = await storage.getAllUsers();
      const safeUsers = users.map(user => ({ ...user, password: undefined }));
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/stats", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const users = await storage.getAllUsers();
      const messages = await storage.getChatHistory();
      const proofs = await storage.getPaymentProofs();
      
      const stats = {
        totalUsers: users.length,
        premiumUsers: users.filter(u => u.isPremium).length,
        totalQuestions: messages.length,
        pendingPayments: proofs.filter(p => p.status === "pending").length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.patch("/api/admin/user/:id/premium", async (req, res) => {
    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    try {
      const { id } = req.params;
      const { isPremium } = req.body;
      
      await storage.updateUserPremiumStatus(id, isPremium);
      res.json({ message: "User premium status updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update user premium status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
