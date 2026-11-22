export type ContactPayload = {
  firstName: string;
  lastName: string;
  userEmail: string;
  phoneNumber: string | null;
  workNumber: string | null;
  address: string;
  dateOfBirth: string | null;
};

// El endpoint de lectura devuelve únicamente identidad y nombre.
export type Contact = {
  id: number;
  firstName: string;
  lastName: string;
} & Partial<Omit<ContactPayload, "firstName" | "lastName">>;
export type DirectoryMode = "view" | "search" | "edit" | "delete";
export type Action = DirectoryMode | "create" | "refresh";
