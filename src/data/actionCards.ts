import type { Action } from "../features/contacts/contactTypes.ts";
export type ActionCard = {
  action: Action;
  buttonText: string;
  description: string;
  operation: string;
  title: string;
  tone?: string;
};
export const actionCards: ActionCard[] = [
  {
    action: "view",
    buttonText: "Ver directorio",
    description: "Consulta los contactos existentes en una vista centralizada.",
    operation: "Consulta de registros",
    title: "Ver contactos",
  },
  {
    action: "search",
    buttonText: "Buscar contacto",
    description: "Encuentra un contacto por nombre, correo o teléfono.",
    operation: "Búsqueda de registros",
    title: "Buscar contacto",
  },
  {
    action: "create",
    buttonText: "Agregar contacto",
    description: "Registra un contacto nuevo en el directorio.",
    operation: "Creación de registro",
    title: "Agregar contacto",
  },
  {
    action: "edit",
    buttonText: "Editar contacto",
    description: "Actualiza la información de un contacto existente.",
    operation: "Actualización de registro",
    title: "Editar contacto",
  },
  {
    action: "delete",
    buttonText: "Eliminar contacto",
    description: "Elimina un contacto después de una confirmación explícita.",
    operation: "Eliminación de registro",
    title: "Eliminar contacto",
    tone: "danger",
  },
  {
    action: "refresh",
    buttonText: "Actualizar actividad",
    description: "Consulta nuevamente los contactos recientes del dashboard.",
    operation: "Consulta de actividad",
    title: "Actualizar actividad",
  },
];
