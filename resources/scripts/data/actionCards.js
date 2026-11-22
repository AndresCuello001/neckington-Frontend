export const actionCards = [
  {
    title: "Ver contactos",
    description: "Consulta los contactos existentes.",
    operation: "Consulta de registros",
    buttonText: "Cargar contactos",
    buttonClass: "btn-primary",
    action: "load-contacts",
  },
  {
    title: "Buscar contacto",
    description:
      "Encuentra rápidamente un contacto por nombre, correo o teléfono.",
    operation: "Búsqueda de registros",
    buttonText: "Abrir buscador",
    buttonClass: "btn-primary",
    action: "search-contacts",
  },
  {
    title: "Agregar contacto",
    description: "Agrega un nuevo contacto a la lista.",
    operation: "Creación de registro",
    buttonText: "Agregar contacto",
    buttonClass: "btn-primary",
    action: "create-contact",
    modalTarget: "#createContactModal",
  },
  {
    title: "Editar contacto",
    description: "Edita la información de un contacto existente.",
    operation: "Actualización de registro",
    buttonText: "Editar contacto",
    buttonClass: "btn-primary",
    action: "edit-contact",
  },
  {
    title: "Eliminar contacto",
    description: "Elimina un contacto de la lista.",
    operation: "Eliminación de registro",
    buttonText: "Eliminar contacto",
    buttonClass: "btn-danger",
    action: "delete-contact",
  },
  {
    title: "Actualizar actividad",
    description:
      "Sincroniza los contactos recientes mostrados en el dashboard.",
    operation: "Consulta de actividad",
    buttonText: "Actualizar dashboard",
    buttonClass: "btn-primary",
    action: "refresh-activity",
  },
];
