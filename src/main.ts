function mount(root: HTMLElement): void {
  const title = document.createElement("h1");
  title.textContent = "Rosary Stone";

  const note = document.createElement("p");
  note.className = "sub";
  note.textContent = "Pray in two languages side by side, read aloud by your device's own voice.";

  root.replaceChildren(title, note);
}

const root = document.querySelector("#app");

if (root instanceof HTMLElement) {
  mount(root);
}
