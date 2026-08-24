const wait = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));
const future = (days, hour, minute = 0) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  value.setHours(hour, minute, 0, 0);
  return value.toISOString();
};
const id = () => crypto.randomUUID();

const users = {
  student: { id: "user-student", name: "Avery Roberts", email: "student@labreserve.dev", role: "student", department: "Chemical Engineering" },
  admin: { id: "user-admin", name: "Dr. Meera Kapoor", email: "admin@labreserve.dev", role: "admin", department: "Research Facilities" }
};

const image = (photo) => `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=480&q=80`;

let equipment = [
  { _id: "eq-1", name: "Zeiss Axio Imager M2", category: "Microscopy", laboratory: "Cell Biology Lab", room: "Room 204", status: "operational", description: "Research-grade fluorescence microscope for live-cell imaging.", imageUrl: image("photo-1576086213369-97a306d36557"), nextAvailable: future(0, 14) },
  { _id: "eq-2", name: "Thermo Scientific 1300 II BSC", category: "Safety Equipment", laboratory: "Microbiology Lab", room: "Room 112", status: "maintenance", description: "Class II biological safety cabinet with HEPA-filtered airflow.", imageUrl: image("photo-1582719478250-c89cae4dc85b"), nextAvailable: future(2, 9) },
  { _id: "eq-3", name: "Eppendorf 5810 R Centrifuge", category: "Centrifuges", laboratory: "Biochemistry Lab", room: "Room 305", status: "operational", description: "Refrigerated high-capacity centrifuge.", imageUrl: image("photo-1532187863486-abf9dbad1b69"), nextAvailable: future(1, 11) },
  { _id: "eq-4", name: "Agilent 1260 Infinity II HPLC", category: "Chromatography", laboratory: "Analytical Lab", room: "Room 310", status: "operational", description: "Liquid chromatography system with diode-array detection.", imageUrl: image("photo-1581093458791-9d42e3c7a84b"), nextAvailable: future(2, 8) },
  { _id: "eq-5", name: "Bio-Rad T100 Thermal Cycler", category: "PCR", laboratory: "Molecular Biology Lab", room: "Room 207", status: "operational", description: "Gradient thermal cycler for routine PCR.", imageUrl: image("photo-1532094349884-543bc11b234d"), nextAvailable: future(3, 13) },
  { _id: "eq-6", name: "Bruker Avance III HD 600 MHz", category: "Spectroscopy", laboratory: "NMR Lab", room: "Room 401", status: "operational", description: "High-field NMR spectrometer for structural analysis.", imageUrl: image("photo-1518152006812-edab29b069ac"), nextAvailable: future(1, 16) }
];

let bookings = [
  { _id: "booking-1", equipment: equipment[0], user: users.student, startTime: future(1, 10), endTime: future(1, 12), purpose: "Live-cell imaging for catalyst toxicity study", status: "approved", createdAt: new Date().toISOString() },
  { _id: "booking-2", equipment: equipment[3], user: users.student, startTime: future(3, 14), endTime: future(3, 16), purpose: "HPLC calibration and sample analysis", status: "pending", createdAt: new Date().toISOString() }
];

let tickets = [
  { _id: "ticket-1", equipment: equipment[1], reportedBy: users.student, title: "Airflow alarm during startup", description: "The alarm remains active after warm-up.", priority: "high", status: "in_progress", createdAt: new Date().toISOString() },
  { _id: "ticket-2", equipment: equipment[5], reportedBy: users.admin, title: "Quarterly probe calibration", description: "Scheduled preventive calibration.", priority: "low", status: "open", createdAt: new Date().toISOString() }
];

let currentUser = users.student;

const response = (data) => ({ success: true, data });
const fail = (message, status = 400) => Object.assign(new Error(message), { status });

function findEquipment(idValue) {
  return equipment.find((item) => item._id === idValue);
}

export async function mockRequest(path, { method = "GET", body } = {}) {
  await wait();
  if (body instanceof FormData) body = Object.fromEntries(body.entries());
  if (path === "/auth/login" && method === "POST") {
    const chosen = body.email?.startsWith("admin") ? users.admin : users.student;
    currentUser = chosen;
    return response({ user: chosen, accessToken: `demo-${chosen.role}-token` });
  }
  if (path === "/auth/register" && method === "POST") {
    currentUser = { id: id(), name: body.name, email: body.email, department: body.department || "", role: "student" };
    return response({ user: currentUser, accessToken: "demo-student-token" });
  }
  if (path === "/auth/me" || path === "/auth/refresh") return response({ user: currentUser, accessToken: `demo-${currentUser.role}-token` });
  if (path === "/auth/logout") return response({ message: "Logged out" });

  if (path === "/equipment/filters") return response({ categories: [...new Set(equipment.map((item) => item.category))].sort(), laboratories: [...new Set(equipment.map((item) => item.laboratory))].sort() });
  if (path.startsWith("/equipment") && method === "GET") {
    const url = new URL(path, "http://demo.local");
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const category = url.searchParams.get("category") || "";
    const laboratory = url.searchParams.get("laboratory") || "";
    const status = url.searchParams.get("status") || "";
    const items = equipment.filter((item) => (!search || `${item.name} ${item.category} ${item.laboratory}`.toLowerCase().includes(search)) && (!category || item.category === category) && (!laboratory || item.laboratory === laboratory) && (!status || item.status === status));
    return response({ items, pagination: { page: 1, limit: 8, total: items.length, pages: 1 } });
  }
  if (path === "/equipment" && method === "POST") {
    const item = { _id: id(), ...body, status: body.status || "operational", imageUrl: body.imageUrl || "", nextAvailable: new Date().toISOString() };
    equipment = [item, ...equipment];
    return response({ equipment: item });
  }
  if (path.startsWith("/equipment/") && method === "PATCH") {
    const equipmentId = path.split("/")[2];
    equipment = equipment.map((item) => item._id === equipmentId ? { ...item, ...body } : item);
    return response({ equipment: findEquipment(equipmentId) });
  }
  if (path.startsWith("/equipment/") && method === "DELETE") {
    equipment = equipment.filter((item) => item._id !== path.split("/")[2]);
    return response({ message: "Equipment deleted" });
  }

  if (path === "/dashboard/summary") {
    const mine = currentUser.role === "admin" ? bookings : bookings.filter((item) => item.user.id === currentUser.id);
    return response({ equipmentCount: equipment.length, availableCount: equipment.filter((item) => item.status === "operational").length, upcomingBookings: mine.filter((item) => ["pending", "approved"].includes(item.status)), openTickets: tickets.filter((item) => item.status !== "resolved") });
  }
  if (path === "/bookings/mine") return response({ bookings: bookings.filter((item) => item.user.id === currentUser.id) });
  if (path.startsWith("/bookings?") || path === "/bookings") {
    if (method === "GET") return response({ bookings });
    if (method === "POST") {
      const selected = findEquipment(body.equipmentId);
      const conflict = bookings.find((item) => item.equipment._id === body.equipmentId && ["pending", "approved"].includes(item.status) && new Date(item.startTime) < new Date(body.endTime) && new Date(item.endTime) > new Date(body.startTime));
      if (conflict) throw fail("That time overlaps an existing reservation", 409);
      const booking = { _id: id(), equipment: selected, user: currentUser, ...body, status: "pending", createdAt: new Date().toISOString() };
      bookings = [booking, ...bookings];
      return response({ booking });
    }
  }
  if (path.endsWith("/cancel") && method === "PATCH") {
    const bookingId = path.split("/")[2];
    bookings = bookings.map((item) => item._id === bookingId ? { ...item, status: "cancelled" } : item);
    return response({ booking: bookings.find((item) => item._id === bookingId) });
  }
  if (path.endsWith("/review") && method === "PATCH") {
    const bookingId = path.split("/")[2];
    bookings = bookings.map((item) => item._id === bookingId ? { ...item, status: body.status, reviewNote: body.reviewNote || "" } : item);
    return response({ booking: bookings.find((item) => item._id === bookingId) });
  }

  if (path.startsWith("/maintenance") && method === "GET") return response({ tickets: currentUser.role === "admin" ? tickets : tickets.filter((item) => item.reportedBy.id === currentUser.id) });
  if (path === "/maintenance" && method === "POST") {
    const ticket = { _id: id(), equipment: findEquipment(body.equipmentId), reportedBy: currentUser, ...body, status: "open", createdAt: new Date().toISOString() };
    tickets = [ticket, ...tickets];
    return response({ ticket });
  }
  if (path.startsWith("/maintenance/") && method === "PATCH") {
    const ticketId = path.split("/")[2];
    tickets = tickets.map((item) => item._id === ticketId ? { ...item, ...body } : item);
    return response({ ticket: tickets.find((item) => item._id === ticketId) });
  }

  throw fail(`Demo route not implemented: ${method} ${path}`, 404);
}
