export interface Appointment {
  id: string;
  createdAt: string;
  nom: string;
  dni: string;
  email: string;
  telefon: string;
  date: string;
  tramitType: string;
}

const STORAGE_KEY = "appointments";

export const getAppointments = (): Appointment[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addAppointment = (appt: Omit<Appointment, "id" | "createdAt">): Appointment => {
  const newAppt: Appointment = {
    ...appt,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const all = getAppointments();
  all.push(newAppt);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return newAppt;
};
