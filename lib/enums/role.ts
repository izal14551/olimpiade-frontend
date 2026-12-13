export const StaffRole = {
  SuperAdmin: "super_admin",
  EventAdmin: "event_admin",
  QuestionOperator: "question_operator",
  FinanceVerifier: "finance_verifier",
  Proctor: "proctor",
} as const;

export type StaffRole = (typeof StaffRole)[keyof typeof StaffRole];

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  [StaffRole.SuperAdmin]: "Super Admin",
  [StaffRole.EventAdmin]: "Admin Event",
  [StaffRole.QuestionOperator]: "Operator Soal",
  [StaffRole.FinanceVerifier]: "Verifikator Keuangan",
  [StaffRole.Proctor]: "Pengawas / Juri",
};
