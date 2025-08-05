import { 
  type User, 
  type InsertUser, 
  type ChatMessage,
  type InsertChatMessage,
  type PaymentProof,
  type InsertPaymentProof,
  type ContactMessage,
  type InsertContactMessage
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPremiumStatus(id: string, isPremium: boolean): Promise<void>;
  getAllUsers(): Promise<User[]>;
  
  // Chat operations
  saveChatMessage(userId: string | undefined, message: InsertChatMessage & { answer: string }): Promise<ChatMessage>;
  getChatHistory(userId?: string): Promise<ChatMessage[]>;
  
  // Payment operations
  savePaymentProof(proof: InsertPaymentProof & { fileName: string; filePath: string; userId?: string }): Promise<PaymentProof>;
  getPaymentProofs(): Promise<PaymentProof[]>;
  updatePaymentStatus(id: string, status: string): Promise<void>;
  
  // Contact operations
  saveContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatMessages: Map<string, ChatMessage>;
  private paymentProofs: Map<string, PaymentProof>;
  private contactMessages: Map<string, ContactMessage>;

  constructor() {
    this.users = new Map();
    this.chatMessages = new Map();
    this.paymentProofs = new Map();
    this.contactMessages = new Map();
    
    // Create admin users
    this.createAdminUsers();
  }

  private async createAdminUsers() {
    const admin1: User = {
      id: randomUUID(),
      username: "Zeek",
      email: "zeek@nust.na",
      password: "Esegel10", // In production, this should be hashed
      fullName: "Zeek Admin",
      role: "admin",
      isPremium: true,
      createdAt: new Date(),
    };
    
    const admin2: User = {
      id: randomUUID(),
      username: "Etu",
      email: "etu@nust.na",
      password: "12345@", // In production, this should be hashed
      fullName: "Etu Admin",
      role: "admin",
      isPremium: true,
      createdAt: new Date(),
    };
    
    this.users.set(admin1.id, admin1);
    this.users.set(admin2.id, admin2);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "user",
      isPremium: insertUser.isPremium || false,
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserPremiumStatus(id: string, isPremium: boolean): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.isPremium = isPremium;
      this.users.set(id, user);
    }
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async saveChatMessage(userId: string | undefined, message: InsertChatMessage & { answer: string }): Promise<ChatMessage> {
    const id = randomUUID();
    const chatMessage: ChatMessage = {
      id,
      userId: userId || null,
      question: message.question,
      answer: message.answer,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, chatMessage);
    return chatMessage;
  }

  async getChatHistory(userId?: string): Promise<ChatMessage[]> {
    const messages = Array.from(this.chatMessages.values());
    if (userId) {
      return messages.filter(msg => msg.userId === userId);
    }
    return messages;
  }

  async savePaymentProof(proof: InsertPaymentProof & { fileName: string; filePath: string; userId?: string }): Promise<PaymentProof> {
    const id = randomUUID();
    const paymentProof: PaymentProof = {
      id,
      userId: proof.userId || null,
      name: proof.name,
      email: proof.email,
      fileName: proof.fileName,
      filePath: proof.filePath,
      status: "pending",
      createdAt: new Date(),
    };
    this.paymentProofs.set(id, paymentProof);
    return paymentProof;
  }

  async getPaymentProofs(): Promise<PaymentProof[]> {
    return Array.from(this.paymentProofs.values());
  }

  async updatePaymentStatus(id: string, status: string): Promise<void> {
    const proof = this.paymentProofs.get(id);
    if (proof) {
      proof.status = status;
      this.paymentProofs.set(id, proof);
      
      // If approved, update user's premium status
      if (status === "approved" && proof.userId) {
        await this.updateUserPremiumStatus(proof.userId, true);
      }
    }
  }

  async saveContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const id = randomUUID();
    const contactMessage: ContactMessage = {
      id,
      name: message.name,
      email: message.email,
      message: message.message,
      createdAt: new Date(),
    };
    this.contactMessages.set(id, contactMessage);
    return contactMessage;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return Array.from(this.contactMessages.values());
  }
}

export const storage = new MemStorage();
