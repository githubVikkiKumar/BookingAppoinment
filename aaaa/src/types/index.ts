
// types/index.ts
export interface Prescription {
  _id: string;
  doctorId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  _id: string;
  name: string;
  specialty: string;
}

export interface Appointment {
  _id: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  appointmentStatus: string;
  paymentStatus: string;
  symptoms: string;
  consultationFee: number;
  createdAt: string;
}
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}
