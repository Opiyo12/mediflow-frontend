/* Patient registration on the facility side: find, register and update patients. */
export { patientsApi } from "./api/patientsApi";
export { BannerChip, PatientBanner } from "./components/PatientBanner";
export { PatientCard } from "./components/PatientCard";
export { PatientPicker } from "./components/PatientPicker";
export { usePatientText } from "./hooks/usePatientText";
export { EditPatientPage } from "./pages/EditPatientPage";
export { OpenPatientByMrnPage } from "./pages/OpenPatientByMrnPage";
export { PatientRecordPage } from "./pages/PatientRecordPage";
export { PatientsPage } from "./pages/PatientsPage";
export { RegisterPatientPage } from "./pages/RegisterPatientPage";
export { getAge } from "./utils/age";
export { matchesSearch } from "./utils/filterPatients";
export { getFormalName } from "./utils/patientName";
export { getPatientRecordUrl } from "./utils/patientLinks";
export type { Patient, Sex } from "./types";
