/* Facility side: workspace and staff management: English texts. The French is in ../fr/staff.ts, under the same keys. */
export const staffEn = {
  // Workspace (who am I, what may I open)
  "workspace.loading": "Opening your workspace…",
  "workspace.noAccessTitle": "Not available for you",
  "workspace.noAccessDescription":
    "Your role doesn't give access to this page. Ask your facility administrator if you need it.",
  "workspace.moduleUnavailable":
    "This module isn't switched on for your facility, or your role can't open it.",
  "workspace.backToDashboard": "Back to dashboard",
  "workspace.moduleBuildingTitle": "This module is being built",
  "workspace.moduleBuildingDescription":
    "It is switched on for your facility and your role can use it. Its screens will appear here soon.",
  "staff.title": "Staff",
  "staff.description":
    "The people who work at {facility}, and the role each one has.",
  "staff.loading": "Loading staff…",
  "staff.addButton": "Add staff",
  "staff.filterByStatus": "Filter by status",
  "staff.filter.all": "All",
  "staff.filter.allRoles": "All roles",
  "staff.search": "Search staff",
  "staff.searchPlaceholder": "Search by name or email",
  "staff.emptyTitle": "Nobody here",
  "staff.emptyDescription": "No staff match these filters.",
  "staff.col.person": "Person",
  "staff.col.role": "Role",
  "staff.col.status": "Status",
  "staff.col.lastSignIn": "Last sign-in",
  "staff.col.joined": "Joined",
  "staff.col.actions": "Actions",
  "staff.actionsFor": "Actions for {name}",
  "staff.you": "You",
  "staff.status.active": "Active",
  "staff.status.inactive": "Inactive",
  "staff.action.changeRole": "Change role",
  "staff.action.deactivate": "Deactivate",
  "staff.action.reactivate": "Reactivate",
  "staff.limit.label": "Staff accounts used",
  "staff.limit.used": "{count} of {limit} staff accounts used",
  "staff.limit.hint":
    "Your {plan} plan sets the limit. Inactive staff don't count.",
  "staff.limit.unlimited": "{count} active staff accounts",
  "staff.limit.unlimitedHint": "Your {plan} plan has no staff limit.",
  "staff.limit.reached":
    "You've reached the staff limit of your {plan} plan. Deactivate someone who has left, or ask MediFlow for a bigger plan.",
  "staff.add.title": "Add a staff member",
  "staff.add.fullName": "Full name",
  "staff.add.fullNamePlaceholder": "e.g. Amina Okello",
  "staff.add.email": "Email",
  "staff.add.emailHint":
    "They sign in with this email. If it already has a MediFlow account, that account is used.",
  "staff.add.role": "Role",
  "staff.add.rolePlaceholder": "Choose a role",
  "staff.add.roleRequired": "Choose a role.",
  "staff.add.submit": "Add staff member",
  "staff.add.doneTitle": "Staff member added",
  "staff.add.done": "{name} was added as {role}.",
  "staff.add.password": "Password",
  "staff.add.existingPassword": "Their existing MediFlow password",
  "staff.add.shareNote":
    "Share this first password securely. In the live system they receive an email invitation instead.",
  "staff.role.title": "Change the role of {name}",
  "staff.role.hint":
    "What they can see and do changes the next time they open a page.",
  "staff.role.save": "Save role",
  "staff.role.done": "The role of {name} was changed.",
  "staff.deactivate.title": "Deactivate {name}?",
  "staff.deactivate.message":
    "They can no longer sign in to this facility. Their account and history are kept, and you can reactivate them later.",
  "staff.deactivate.confirm": "Deactivate",
  "staff.deactivate.done": "{name} was deactivated.",
  "staff.reactivate.title": "Reactivate {name}?",
  "staff.reactivate.message":
    "They can sign in again, with the role they had. They count towards your plan's staff limit.",
  "staff.reactivate.confirm": "Reactivate",
  "staff.reactivate.done": "{name} was reactivated.",
};
