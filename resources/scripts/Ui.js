function createCard(card) {
  return `
    <div class="col-12 col-md-6 col-xl-3">
      <article class="card contact-card h-100">
        <div class="card-body d-flex flex-column">
          <h3 class="card-title h5">
            ${card.title}
          </h3>

          <p class="card-text">
            ${card.description}
          </p>

          <button
            type="button"
            class="btn ${card.buttonClass} mt-auto"
          >
            ${card.buttonText}
          </button>
        </div>
      </article>
    </div>
  `;
}   


