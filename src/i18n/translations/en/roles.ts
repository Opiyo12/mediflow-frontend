/* Roles & Permissions: English texts. The French is in ../fr/roles.ts, under the same keys. */
export const rolesEn = {
  // Built-in role descriptions (their names are role.* in common.ts)
  "roleDescription.facility_admin":
    "Runs the facility: staff, settings and every module",
  "roleDescription.receptionist":
    "Registers patients, books visits and manages queues",
  "roleDescription.nurse":
    "Takes vitals, gives care and medicines on the wards",
  "roleDescription.doctor":
    "Sees patients, orders tests, prescribes and admits",
  "roleDescription.lab_technician":
    "Collects samples, runs tests and releases results",
  "roleDescription.pharmacist":
    "Dispenses medicines and looks after drug stock",
  "roleDescription.cashier":
    "Takes payments, issues receipts and handles insurance",
  "permissionAction.view": "View",
  "permissionAction.create": "Create",
  "permissionAction.edit": "Edit",
  "permissionAction.delete": "Delete",
  "permissionAction.approve": "Approve",
  "permissionGroup.administration": "Administration",
  "permissionArea.staff": "Staff accounts",
  "permissionArea.settings": "Facility settings",
  "approveMeans.discharge": "sign off a patient's discharge",
  "approveMeans.laboratory": "verify and release results",
  "approveMeans.radiology": "sign off imaging reports",
  "approveMeans.blood_bank": "release blood for a patient",
  "approveMeans.pharmacy": "stock adjustments and write-offs",
  "approveMeans.billing": "discounts, waivers and refunds",
  "approveMeans.insurance": "send claims to insurers",
  "approveMeans.inventory": "purchase orders",
  "approveMeans.hr": "leave and shift changes",
  "roles.title": "Roles & Permissions",
  "roles.description":
    "The roles every facility starts with, and what each role is allowed to do.",
  "roles.loading": "Loading roles…",
  "roles.none": "No roles found.",
  "roles.new": "New role",
  "roles.listTitle": "Roles",
  "roles.listDescription": "{total} roles · {custom} custom",
  "roles.fullAccess": "Full access",
  "roles.builtIn": "Built-in",
  "roles.custom": "Custom",
  "roles.permissionCount.one": "{count} permission",
  "roles.permissionCount.other": "{count} permissions",
  "roles.staffCount.one": "{count} staff member",
  "roles.staffCount.other": "{count} staff",
  "roles.header.usage":
    "{count} of {total} permissions · {staff} in all facilities",
  "roles.editDetails": "Edit details",
  "roles.duplicate": "Duplicate",
  "roles.delete": "Delete",
  "roles.deleteBlocked":
    "Staff still have this role. Give them another role first.",
  "roles.fullAccessNote":
    "{name} can do everything in their own facility, so its permissions can't be changed.",
  "roles.rulesNote":
    "Create, Edit, Delete and Approve also give View. A permission only works in facilities that have its module switched on.",
  "roles.saved": "{name} permissions saved. They apply to every facility.",
  "roles.created": "{name} created. Now choose what it can do.",
  "roles.unsaved.one": "{count} unsaved change",
  "roles.unsaved.other": "{count} unsaved changes",
  "roles.unsavedTo": "to {name}",
  "roles.discard": "Discard",
  "roles.save": "Save changes",
  "roles.discardTitle": "Discard your changes to {name}?",
  "roles.discardMessage":
    "The permissions you ticked or unticked haven't been saved.",
  "roles.discardConfirm": "Discard changes",
  "roles.deleteTitle": "Delete the {name} role?",
  "roles.deleteMessage":
    "It will no longer be offered to facilities. This can't be undone.",
  "roles.deleteConfirm": "Delete role",
  "roles.copyName": "{name} (copy)",
  "roles.matrix.area": "Area",
  "roles.matrix.moduleOff": "Module off",
  "roles.matrix.approve": "Approve: {text}",
  "roles.matrix.notAvailable": "Not available",
  "roles.form.newTitle": "New role",
  "roles.form.editTitle": "Edit role details",
  "roles.form.name": "Name",
  "roles.form.namePlaceholder": "e.g. Radiographer",
  "roles.form.description": "What does this role do?",
  "roles.form.descriptionPlaceholder": "e.g. Takes X-rays and scans",
  "roles.form.copyFrom": "Start with the permissions of",
  "roles.form.copyHint": "You can change every permission afterwards.",
  "roles.form.startEmpty": "No role: start empty",
  "roles.form.nameRequired": "Enter a name for the role.",
  "roles.form.create": "Create role",
  "roles.form.save": "Save details",

  // Merge permission
  "approveMeans.opd": "sign consultation notes",
  "approveMeans.registration": "merge patient records",
};
