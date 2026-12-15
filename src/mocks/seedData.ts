import type { MockDatabase } from "./mockDb";

/*
  Demo data the mock database starts with.
  All names, emails and phone numbers are made up.
*/

/** Every demo account uses this password. */
export const DEMO_PASSWORD = "password123";

export const SEED_DATA: MockDatabase = {
  facilities: [
    {
      id: "fac-riverside",
      name: "Riverside General Hospital",
      type: "hospital",
      location: "Riverside, Central District",
      phone: "0700 100 200",
      email: "info@riverside.test",
      status: "active",
      createdAt: "2026-09-02T08:00:00.000Z",
    },
    {
      id: "fac-hillcrest",
      name: "Hillcrest Medical Centre",
      type: "medical_center",
      location: "Hillcrest, North District",
      phone: "0700 300 400",
      email: "info@hillcrest.test",
      status: "active",
      createdAt: "2026-10-15T08:00:00.000Z",
    },
    {
      id: "fac-sunrise",
      name: "Sunrise Family Clinic",
      type: "clinic",
      location: "Lakeside, West District",
      phone: "0700 500 600",
      email: "info@sunrise.test",
      status: "suspended",
      createdAt: "2026-11-20T08:00:00.000Z",
    },
  ],

  users: [
    // Platform
    {
      id: "usr-1",
      fullName: "Alex Morgan",
      email: "super@mediflow.test",
      role: "super_admin",
      facilityId: null,
      password: DEMO_PASSWORD,
    },

    // Riverside General Hospital
    {
      id: "usr-2",
      fullName: "Grace Miller",
      email: "admin@riverside.test",
      role: "facility_admin",
      facilityId: "fac-riverside",
      password: DEMO_PASSWORD,
    },
    {
      id: "usr-3",
      fullName: "Daniel Brooks",
      email: "doctor@riverside.test",
      role: "doctor",
      facilityId: "fac-riverside",
      password: DEMO_PASSWORD,
    },
    {
      id: "usr-4",
      fullName: "Amina Yusuf",
      email: "pharmacy@riverside.test",
      role: "pharmacist",
      facilityId: "fac-riverside",
      password: DEMO_PASSWORD,
    },
    {
      id: "usr-5",
      fullName: "Peter Collins",
      email: "reception@riverside.test",
      role: "receptionist",
      facilityId: "fac-riverside",
      password: DEMO_PASSWORD,
    },

    // Hillcrest Medical Centre
    {
      id: "usr-6",
      fullName: "Maria Santos",
      email: "admin@hillcrest.test",
      role: "facility_admin",
      facilityId: "fac-hillcrest",
      password: DEMO_PASSWORD,
    },
    {
      id: "usr-7",
      fullName: "John Carter",
      email: "cashier@hillcrest.test",
      role: "cashier",
      facilityId: "fac-hillcrest",
      password: DEMO_PASSWORD,
    },

    // Sunrise Family Clinic (suspended: its staff cannot sign in)
    {
      id: "usr-8",
      fullName: "Faith Okafor",
      email: "admin@sunrise.test",
      role: "facility_admin",
      facilityId: "fac-sunrise",
      password: DEMO_PASSWORD,
    },
  ],
};
