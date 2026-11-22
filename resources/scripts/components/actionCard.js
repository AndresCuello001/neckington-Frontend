export function createActionCard(card) {
  const modalAttributes = card.modalTarget
    ? `data-bs-toggle="modal" data-bs-target="${card.modalTarget}"`
    : "";

  return `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="card action-card" data-action-card="${card.action}">
        <div class="card-body">
          <h2 class="action-card__title">${card.title}</h2>
          <p class="action-card__description">${card.description}</p>
          <div class="action-card__meta">
            <span class="action-card__meta-label">Operación</span>
            <strong class="action-card__meta-value">${card.operation}</strong>
          </div>
          <button
            type="button"
            class="btn ${card.buttonClass} action-card__button"
            data-action="${card.action}"
            ${modalAttributes}
          >
            ${card.buttonText}
          </button>
        </div>
      </article>
    </div>
  `;
}
