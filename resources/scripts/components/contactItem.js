function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

export function createContactItem(contact, options = {}) {
  const { animate = false, animationDelay = 0 } = options;
  const item = document.createElement("article");
  const content = document.createElement("div");

  item.className = "list-group-item contact-item";
  item.setAttribute("role", "listitem");

  content.append(createTextElement("p", "contact-item__name", contact.name));

  if (contact.phone) {
    content.append(
      createTextElement("p", "contact-item__phone", contact.phone),
    );
  }

  if (contact.email) {
    content.append(
      createTextElement("p", "contact-item__email", contact.email),
    );
  }

  if (contact.description) {
    content.append(
      createTextElement("p", "contact-item__description", contact.description),
    );
  }

  const date = createTextElement(
    "time",
    "contact-item__date",
    contact.date ?? "Ahora",
  );

  if (contact.createdAt) {
    date.dateTime = contact.createdAt;
  }

  item.append(content, date);

  if (animate) {
    item.classList.add("contact-item--entering");
    item.style.setProperty("--contact-animation-delay", `${animationDelay}ms`);
    item.addEventListener(
      "animationend",
      () => item.classList.remove("contact-item--entering"),
      { once: true },
    );
  }

  return item;
}
