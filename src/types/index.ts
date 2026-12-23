export type Role = "attendee" | "organizer";

export type JwtUser = {
  id: number;
  role: Role;
};