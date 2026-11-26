const pages = [...document.querySelectorAll("[data-page]")];
const links = [...document.querySelectorAll(".top nav a")];
let activePage;

function showPage() {
  const hash = location.hash;
  const page = pages.find(({ id }) => hash === "#" + id) || pages[0];
  pages.forEach((section) => { section.hidden = section !== page; });
  links.forEach((link) => {
    if (link.hash === "#" + page.id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  if (hash === "#rates") {
    document.querySelector("#rates").scrollIntoView();
  } else if (activePage && (activePage !== page || hash === "#prices") && hash !== "#main") {
    const heading = page.querySelector("h1");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  activePage = page;
}

window.addEventListener("hashchange", showPage);
showPage();

const products = {
  cappuccino: { name: "Капучино", price: 75 },
  "flat-white": { name: "Флет-вайт", price: 90 },
  croissant: { name: "Мигдалевий круасан", price: 105 }
};
const cart = new Map();
const filters = document.querySelector("#menu-filters");
const menu = document.querySelector("#menu-items");
const basketItems = document.querySelector("#basket-items");
const total = document.querySelector("#basket-total");
const order = document.querySelector("#order");
const feedback = document.querySelector("#order-feedback");

filters.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-filter]");
  if (!filter) return;
  filters.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === filter));
  });
  for (const item of menu.children) {
    item.hidden = filter.dataset.filter !== "all" && filter.dataset.filter !== item.dataset.kind;
  }
});

function renderCart() {
  basketItems.replaceChildren();
  let sum = 0;
  let count = 0;
  for (const [id, quantity] of cart) {
    const { name, price } = products[id];
    count += quantity;
    sum += price * quantity;
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name + " × " + quantity;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Прибрати";
    remove.dataset.remove = id;
    remove.setAttribute("aria-label", "Прибрати одну позицію: " + name);
    item.append(label, remove);
    basketItems.append(item);
  }
  total.textContent = count ? "Кількість: " + count + " · Разом: " + sum + " грн" : "Кошик порожній.";
  order.disabled = count === 0;
  return sum;
}

menu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-item]");
  if (!button) return;
  const id = button.dataset.item;
  cart.set(id, (cart.get(id) || 0) + 1);
  feedback.textContent = "";
  renderCart();
});

basketItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const id = button.dataset.remove;
  const quantity = cart.get(id);
  if (quantity > 1) cart.set(id, quantity - 1);
  else cart.delete(id);
  renderCart();
  const next = basketItems.querySelector('[data-remove="' + id + '"]') ||
    basketItems.querySelector("button") || filters.querySelector('[aria-pressed="true"]');
  next.focus();
});

order.addEventListener("click", () => {
  const amount = renderCart();
  if (!amount) return;
  cart.clear();
  renderCart();
  feedback.textContent = "Демозамовлення на " + amount + " грн оформлено. ";
  feedback.textContent += "Кав’ярня його не отримає.";
  filters.querySelector('[aria-pressed="true"]').focus();
});

const message = document.querySelector("#bot-message");
const choices = document.querySelector("#bot-choices");
const reset = document.querySelector("#bot-reset");
const steps = [
  { prompt: "Вітаю! Допоможу записатися до салону. Оберіть послугу.", options: ["Стрижка", "Манікюр", "Укладка"] },
  { prompt: "На який день вам зручно?", options: ["Завтра", "Післязавтра"] },
  { prompt: "Оберіть зручний час.", options: ["10:00", "13:30", "16:00"] }
];
const selection = [];
let confirmed = false;

function renderBot(moveFocus = false) {
  const step = steps[selection.length];
  const summary = selection.join(" · ");
  choices.replaceChildren();
  reset.hidden = !selection.length;
  if (confirmed) {
    message.textContent = "Демозапис підтверджено. " + summary;
  } else {
    message.textContent = step ? step.prompt : "Підтвердити демозапис? " + summary;
    for (const option of step ? step.options : ["Підтвердити запис"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", () => {
        if (step) selection.push(option);
        else confirmed = true;
        renderBot(true);
      });
      choices.append(button);
    }
  }
  if (moveFocus) (choices.firstElementChild || reset).focus();
}

reset.addEventListener("click", () => {
  selection.length = 0;
  confirmed = false;
  renderBot(true);
});
renderBot();
