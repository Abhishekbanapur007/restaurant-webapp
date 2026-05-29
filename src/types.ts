/**
 * Shared Type Definitions for Aura Dine Booking System
 */

export interface Table {
  _id?: string;
  tableNumber: number;
  seats: number;
  status: 'Available' | 'Reserved';
}

export interface Customer {
  _id?: string;
  name: string;
  phone: string;
  email: string;
  createdAt?: string;
}

export interface SelectedFoodItem {
  id: string;
  name: string;
  price: number;
  category: string;
  quantity: number;
  image?: string;
}

export interface Booking {
  _id?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tableNumber: number;
  seatsCount: number;
  bookingDate: string; // YYYY-MM-DD
  bookingTime: string; // HH:MM
  foodOrdered: SelectedFoodItem[];
  totalBill: number;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
  trackingStatus?: 'Preparing' | 'Ready' | 'Served';
  createdAt?: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar: string;
}

export interface FoodItem {
  id: string;
  name: string;
  price: number;
  category: 'Starters' | 'South Indian' | 'North Indian' | 'Desserts' | 'Drinks';
  description: string;
  image: string;
}
