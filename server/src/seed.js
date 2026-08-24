import "dotenv/config";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { Booking } from "./models/Booking.js";
import { Equipment } from "./models/Equipment.js";
import { MaintenanceTicket } from "./models/MaintenanceTicket.js";
import { User } from "./models/User.js";

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=80`;

function futureDate(days, hour, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function seed() {
  await connectDatabase();
  await Promise.all([Booking.deleteMany({}), MaintenanceTicket.deleteMany({}), Equipment.deleteMany({}), User.deleteMany({})]);

  const admin = new User({ name: "Dr. Meera Kapoor", email: "admin@labreserve.dev", role: "admin", department: "Research Facilities" });
  const student = new User({ name: "Avery Roberts", email: "student@labreserve.dev", role: "student", department: "Chemical Engineering" });
  await Promise.all([admin.setPassword("Admin@123"), student.setPassword("Student@123")]);
  await Promise.all([admin.save(), student.save()]);

  const equipment = await Equipment.insertMany([
    { name: "Zeiss Axio Imager M2", category: "Microscopy", laboratory: "Cell Biology Lab", room: "Room 204", description: "Research-grade fluorescence microscope for live-cell and fixed-sample imaging.", status: "operational", imageUrl: image("photo-1576086213369-97a306d36557"), createdBy: admin._id },
    { name: "Thermo Scientific 1300 II BSC", category: "Safety Equipment", laboratory: "Microbiology Lab", room: "Room 112", description: "Class II biological safety cabinet with HEPA-filtered airflow.", status: "maintenance", imageUrl: image("photo-1582719478250-c89cae4dc85b"), createdBy: admin._id },
    { name: "Eppendorf 5810 R Centrifuge", category: "Centrifuges", laboratory: "Biochemistry Lab", room: "Room 305", description: "Refrigerated high-capacity centrifuge for plates, bottles, and tubes.", status: "operational", imageUrl: image("photo-1532187863486-abf9dbad1b69"), createdBy: admin._id },
    { name: "Agilent 1260 Infinity II HPLC", category: "Chromatography", laboratory: "Analytical Lab", room: "Room 310", description: "High-performance liquid chromatography system with diode-array detection.", status: "operational", imageUrl: image("photo-1581093458791-9d42e3c7a84b"), createdBy: admin._id },
    { name: "Bio-Rad T100 Thermal Cycler", category: "PCR", laboratory: "Molecular Biology Lab", room: "Room 207", description: "Gradient thermal cycler for routine PCR amplification.", status: "operational", imageUrl: image("photo-1532094349884-543bc11b234d"), createdBy: admin._id },
    { name: "Bruker Avance III HD 600 MHz", category: "Spectroscopy", laboratory: "NMR Lab", room: "Room 401", description: "High-field NMR spectrometer for structural analysis.", status: "operational", imageUrl: image("photo-1518152006812-edab29b069ac"), createdBy: admin._id }
  ]);

  await Booking.create({ equipment: equipment[0]._id, user: student._id, startTime: futureDate(1, 10), endTime: futureDate(1, 12), purpose: "Live-cell imaging for catalyst toxicity study", status: "approved", reviewedBy: admin._id });
  await Booking.create({ equipment: equipment[3]._id, user: student._id, startTime: futureDate(3, 14), endTime: futureDate(3, 16), purpose: "HPLC calibration and sample analysis", status: "pending" });
  await MaintenanceTicket.create({ equipment: equipment[1]._id, reportedBy: student._id, title: "Airflow alarm during startup", description: "The airflow alarm remains active after the normal warm-up period.", priority: "high", status: "in_progress" });

  console.log("Seed complete");
  console.log("Student: student@labreserve.dev / Student@123");
  console.log("Admin:   admin@labreserve.dev / Admin@123");
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
