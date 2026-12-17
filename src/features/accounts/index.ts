/*
  The public "front door" of the accounts module:
  platform-wide login accounts and their links (memberships) to facilities.
*/
export { accountsApi } from "./api/accountsApi";
export type { AccountSummary, TenantMembership, UserAccount } from "./types";
