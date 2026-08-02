const cardsInfo = [
  {
    title: 'Ver contactos',
    description: 'Consulta los contactos existentes.',
    buttonText: 'Cargar contactos',
    buttonClass: 'btn-primary',
  },

  {
    title: 'Agregar contacto',
    description: 'Agrega un nuevo contacto a la lista.',
    buttonText: 'Agregar contacto',
    buttonClass: 'btn-primary',
  },

  {
    title: 'Editar contacto',
    description: 'Edita la información de un contacto existente.',
    buttonText: 'Editar contacto',
    buttonClass: 'btn-primary',
  },

  {
    title: 'Eliminar contacto',
    description: 'Elimina un contacto de la lista.',
    buttonText: 'Eliminar contacto',
    buttonClass: 'btn-danger',
  },
]

const cardsContainer = document.getElementById('crudCards');
const CardsHTML = cardsInfo.map(createCard).join('');

cardsContainer.innerHTML = CardsHTML;


// cardsInfo.forEach((card) => {