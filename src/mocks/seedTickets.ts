import type { SupportTicket, TicketMessage } from "@/features/support/types";

/*
  Demo support tickets. All names and details are made up.
  Messages with fromMediflow: false were written by the facility.
*/

const ALEX = { name: "Alex Morgan", email: "super@mediflow.test" };
const GRACE = { name: "Grace Miller", email: "admin@riverside.test" };
const FAITH = { name: "Faith Okafor", email: "admin@sunrise.test" };
const MARIA = { name: "Maria Santos", email: "admin@hillcrest.test" };

export const SEED_TICKETS: SupportTicket[] = [
  {
    id: "tkt-1001",
    number: 1001,
    subject: "Lab result printouts come out blank",
    category: "technical",
    priority: "high",
    status: "in_progress",
    facilityId: "fac-riverside",
    facilityName: "Riverside General Hospital",
    requesterName: GRACE.name,
    requesterEmail: GRACE.email,
    assigneeId: "acc-1",
    assigneeName: ALEX.name,
    createdAt: at("2026-12-14T08:55"),
    updatedAt: at("2026-12-16T10:20"),
    messages: [
      message(
        "m-1",
        GRACE,
        false,
        false,
        "2026-12-14T08:55",
        "Since this morning, when the lab prints a patient's results, the page comes out blank. The results show fine on screen. This is slowing down the wards.",
      ),
      message(
        "m-2",
        ALEX,
        true,
        false,
        "2026-12-14T09:45",
        "Thank you, Grace. We're looking into it. Could you tell us which printer the lab uses, and send a photo of the print settings?",
      ),
      message(
        "m-3",
        GRACE,
        false,
        false,
        "2026-12-15T07:30",
        "It's the HP LaserJet in the lab office. Photo attached in our email. It happens for every patient.",
      ),
      message(
        "m-4",
        ALEX,
        true,
        true,
        "2026-12-16T10:20",
        "Same problem reported on the test server after Friday's update to the print layout. Asked the developers to check the lab report template.",
      ),
    ],
  },
  {
    id: "tkt-1002",
    number: 1002,
    subject: "Our account is suspended but we have paid",
    category: "billing",
    priority: "urgent",
    status: "open",
    facilityId: "fac-sunrise",
    facilityName: "Sunrise Family Clinic",
    requesterName: FAITH.name,
    requesterEmail: FAITH.email,
    assigneeId: null,
    assigneeName: null,
    createdAt: at("2026-12-16T07:10"),
    updatedAt: at("2026-12-16T07:10"),
    messages: [
      message(
        "m-5",
        FAITH,
        false,
        false,
        "2026-12-16T07:10",
        "Our staff can't sign in since last week. We sent the December payment by bank transfer on 13 December. Reference SFC-1213. Please reactivate us, patients are waiting.",
      ),
    ],
  },
  {
    id: "tkt-1003",
    number: 1003,
    subject: "Please add a second cashier account",
    category: "account",
    priority: "normal",
    status: "waiting",
    facilityId: "fac-hillcrest",
    facilityName: "Hillcrest Medical Centre",
    requesterName: MARIA.name,
    requesterEmail: MARIA.email,
    assigneeId: "acc-1",
    assigneeName: ALEX.name,
    createdAt: at("2026-12-11T13:00"),
    updatedAt: at("2026-12-12T09:15"),
    messages: [
      message(
        "m-6",
        MARIA,
        false,
        false,
        "2026-12-11T13:00",
        "We hired a new cashier. Can you create an account for her?",
      ),
      message(
        "m-7",
        ALEX,
        true,
        false,
        "2026-12-12T09:15",
        "Happy to help. As the facility administrator you can add staff yourself soon. For now, please send us her full name and work email.",
      ),
    ],
  },
  {
    id: "tkt-1004",
    number: 1004,
    subject: "Can we import our old patient records?",
    category: "data",
    priority: "normal",
    status: "open",
    facilityId: "fac-lakeview",
    facilityName: "Lakeview Health Centre",
    requesterName: GRACE.name,
    requesterEmail: GRACE.email,
    assigneeId: null,
    assigneeName: null,
    createdAt: at("2026-12-15T11:40"),
    updatedAt: at("2026-12-15T11:40"),
    messages: [
      message(
        "m-8",
        GRACE,
        false,
        false,
        "2026-12-15T11:40",
        "Lakeview has about 4,000 patient records in an Excel file from the old system. Can MediFlow import them before we start?",
      ),
    ],
  },
  {
    id: "tkt-1005",
    number: 1005,
    subject: "Idea: SMS reminders for appointments",
    category: "feature",
    priority: "low",
    status: "resolved",
    facilityId: "fac-riverside",
    facilityName: "Riverside General Hospital",
    requesterName: GRACE.name,
    requesterEmail: GRACE.email,
    assigneeId: "acc-1",
    assigneeName: ALEX.name,
    createdAt: at("2026-12-01T10:00"),
    updatedAt: at("2026-12-09T16:00"),
    messages: [
      message(
        "m-9",
        GRACE,
        false,
        false,
        "2026-12-01T10:00",
        "Many patients miss their appointments. Could MediFlow send them an SMS the day before?",
      ),
      message(
        "m-10",
        ALEX,
        true,
        false,
        "2026-12-09T16:00",
        "Great idea, thank you. It's planned in the Patient engagement module, which is in beta. We'll let you know when it's ready.",
      ),
    ],
  },
];

/* Small helpers that keep the list above short. */

function at(dateTime: string): string {
  return `${dateTime}:00.000Z`;
}

function message(
  id: string,
  author: { name: string; email: string },
  fromMediflow: boolean,
  isInternal: boolean,
  dateTime: string,
  body: string,
): TicketMessage {
  return {
    id,
    authorName: author.name,
    authorEmail: author.email,
    fromMediflow,
    isInternal,
    body,
    createdAt: at(dateTime),
  };
}
