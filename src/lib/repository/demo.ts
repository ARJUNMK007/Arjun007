import { randomUUID } from "crypto";
import type { Appointment, AppointmentStatus } from "../types";

/** Clearly fictional sample appointments, only created when DEMO_DATA=true. */
export function demoAppointments(): Appointment[] {
  const rows: [string, string, string, string | null, number, string, AppointmentStatus][] = [
    ["Sample Patient A", "0500000001", "internal-medicine", "adel-abdulaty", 1, "10:00", "PENDING"],
    ["Sample Patient B", "0500000002", "obstetrics-gynecology", "mervat-abdulsalam", 2, "09:30", "PENDING"],
    ["Sample Patient C", "0500000003", "residency-medical-test", null, 1, "08:30", "PENDING"],
    ["Sample Patient D", "0500000004", "dental", "ayaz", 3, "17:30", "PENDING"],
    ["Sample Patient E", "0500000005", "dental", "rakhshinda-nahid", 0, "17:00", "APPROVED"],
    ["Sample Patient F", "0500000006", "general-medicine-emergency", "haifa-yousif", 0, "13:00", "APPROVED"],
    ["Sample Patient G", "0500000007", "obstetrics-gynecology", "saba-kanwal", 2, "11:00", "RESCHEDULED"],
    ["Sample Patient H", "0500000008", "orthopedics", "muhammed-ali", 1, "11:00", "CANCELLED"],
    ["Sample Patient I", "0500000009", "laboratory", null, -1, "08:00", "REJECTED"],
    ["Sample Patient J", "0500000010", "internal-medicine", "maryam-mueez", 0, "09:30", "APPROVED"],
  ];
  const today = new Date();
  return rows.map(([name, phone, dept, doctor, offset, time, status], i) => {
    const d = new Date(today); d.setDate(d.getDate() + offset);
    const created = new Date(today.getTime() - (i + 1) * 3600_000 * 3).toISOString();
    const date = d.toISOString().slice(0, 10);
    const ref = `ISPC-DEMO-${String(1000 + i)}`;
    return {
      id: randomUUID(), reference: ref, patientName: name, phone, email: null, department: dept, doctor, date, time,
      message: "Sample request created for demonstration.", status, reason: null, createdAt: created, updatedAt: created,
      events: [{ at: created, type: "CREATED", status: "PENDING" }],
    };
  });
}
