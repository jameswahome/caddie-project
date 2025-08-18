export type UserRole = "member" | "caddie" | "admin";

export type LevelType =
  | "beginner"
  | "High Handicap"
  | "Low Handicap"
  | "Mid Handicap"
  | "Scratch Golfer"
  | "Professional";

export type BookingStatus = "pending" | "accepted" | "completed" | "cancelled";

export interface User {
  _id: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  yearOfBirth: number;
  role: UserRole;
  name: string;
  profileImage?: string;
  levelType?: LevelType;
  bio?: string;
  createdAt: string;
}

export interface Caddie extends User {
  role: "caddie";
  rating: number;
  pricePerRound: number;
  experience: number;
  specialties: string[];
  availability: boolean;
  totalBookings: number;
  reviewCount: number;
}

export interface CharacterInterface {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewInterface {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaddieInterface {
  _id: string;
  rating: number;
  price: number;
  userId: User;
  characterIds: CharacterInterface[];
  reviewCount: number;
  bookingCount: number;
  bio?: string;
  reviews?: ReviewInterface[];
}

export interface MemberInterface {
  userId: User;
  bookingCount: number;
  createdAt: string;
  _id: string;
  level: LevelType;
}

export interface Admin extends User {
  role: "admin";
}

export interface Booking {
  _id: string;
  memberId: MemberInterface;
  caddieId: CaddieInterface;
  date: string;
  time: string;
  status: BookingStatus;
  notes?: string;
  rating?: number;
  reviewId?: ReviewInterface;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  setTokenAndUser: (user: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

export interface SignupData {
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  yearOfBirth: number;
  password: string;
  confirmPassword: string;
  level: LevelType;
  name: string;
  role: "member";
}

export interface FilterOptions {
  rating?: number;
  gender?: string;
  priceRange?: [number, number];
  availability?: boolean;
  search?: string;
}

export interface BookingRequest {
  caddieId: string;
  date: string;
  time: string;
  notes?: string;
}
