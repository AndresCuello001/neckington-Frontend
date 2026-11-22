import type { ActionCard } from "../../../data/actionCards.ts";
import type { Action } from "../contactTypes.ts";
export default function ActionCards({
  cards,
  onAction,
}: {
  cards: ActionCard[];
  onAction: (action: Action) => void;
}) {
  return (
    <div className="row g-4">
      {cards.map((card) => (
        <div className="col-12 col-md-6 col-xl-4" key={card.action}>
          <article
            className="card action-card"
            data-action-card={
              card.tone === "danger" ? "delete-contact" : card.action
            }
          >
            <div className="card-body">
              <h2 className="action-card__title">{card.title}</h2>
              <p className="action-card__description">{card.description}</p>
              <div className="action-card__meta">
                <span className="action-card__meta-label">Operación</span>
                <strong className="action-card__meta-value">
                  {card.operation}
                </strong>
              </div>
              <button
                className="btn action-card__button"
                onClick={() => onAction(card.action)}
                type="button"
              >
                {card.buttonText}
              </button>
            </div>
          </article>
        </div>
      ))}
    </div>
  );
}
