const gear = [
    { id: crypto.randomUUID(), name: "Bučice 12 kg", category: "utezi", weightKg: 12, packed: true },
    { id: crypto.randomUUID(), name: "Konopac za preskakanje", category: "kardio", weightKg: 0.4, packed: false },
    { id: crypto.randomUUID(), name: "Girja 16 kg", category: "utezi", weightKg: 16, packed: false },
    { id: crypto.randomUUID(), name: "Podloga za vježbanje", category: "dodaci", weightKg: 1.2, packed: true },
    { id: crypto.randomUUID(), name: "Kompresijske čarape", category: "odjeća", weightKg: 0.2, packed: false },
    { id: crypto.randomUUID(), name: "Elastične trake", category: "dodaci", weightKg: 0.5, packed: false },
];

console.log(gear);

const state = {
    search: "",
    category: "sve",
    sort: "name-asc",
};

const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const empty = document.querySelector("#empty");
const form = document.querySelector("#add-form");
const nameInput = form.elements.name;
const categoryInput = form.elements.category;
const weightInput = form.elements.weightKg;
const packedInput = form.elements.packed;
const message = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const filterCategorySelect = document.querySelector("#filter-category");
const sortBySelect = document.querySelector("#sort-by");

function getVisibleGear() {
    const query = state.search.trim().toLowerCase();

    const filtered = gear.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(query);
        const matchesCategory = state.category === "sve" || item.category === state.category;
        return matchesSearch && matchesCategory;
    });

    return filtered.sort((a, b) => {
        switch (state.sort) {
            case "name-desc":
                return b.name.localeCompare(a.name, "hr");
            case "weight-asc":
                return a.weightKg - b.weightKg;
            case "weight-desc":
                return b.weightKg - a.weightKg;
            case "name-asc":
            default:
                return a.name.localeCompare(b.name, "hr");
        }
    });
}

function createItem(item) {
    const li = document.createElement("li");
    li.dataset.id = item.id;
    li.className = "item";
    li.classList.toggle("item-packed", item.packed);
    li.classList.toggle("item-unpacked", !item.packed);

    const text = document.createElement("span");
    text.className = "item-text";
    text.textContent = `${item.name} - ${item.category} - ${item.weightKg} kg`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.action = "toggle";
    toggle.dataset.id = item.id;
    toggle.className = "btn btn-toggle";
    toggle.textContent = item.packed ? "Vrati" : "Spakirano";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.dataset.id = item.id;
    remove.className = "btn btn-delete";
    remove.textContent = "Obriši";

    li.append(text, toggle, remove);
    return li;
}

function render() {
    const visibleGear = getVisibleGear();

    list.replaceChildren(...visibleGear.map(createItem));
    counter.textContent = `Prikazano ${visibleGear.length} od ${gear.length}`;
    empty.hidden = visibleGear.length > 0;
}

list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const li = button.closest("li");
    const id = button.dataset.id || li?.dataset.id;
    if (!id) return;

    const action = button.dataset.action;

    if (action === "toggle") {
        const item = gear.find((g) => g.id === id);
        if (item) {
            item.packed = !item.packed;
        }
    } else if (action === "delete") {
        const index = gear.findIndex((g) => g.id === id);
        if (index !== -1) {
            gear.splice(index, 1);
        }
    }

    render();
});

document.querySelector("#hint-close").addEventListener("click", () => {
    document.querySelector("#hint").remove();
}, { once: true });

function errorMessage(field) {
    const v = field.validity;

    if (v.valueMissing) return "Ovo polje je obavezno.";
    if (v.tooShort) return `Upiši barem ${field.minLength} znaka.`;
    if (v.badInput) return "Upiši broj.";
    if (v.rangeUnderflow) return `Najmanje ${field.min} kg.`;
    if (v.rangeOverflow) return `Najviše ${field.max} kg.`;
    if (v.stepMismatch) return `Upiši vrijednost s najviše jednom decimalom (korak ${field.step}).`;
    if (v.customError) return field.validationMessage;

    return "";
}

function checkUniqueName() {
    const normalized = nameInput.value.trim().toLowerCase();
    const exists = gear.some((item) => item.name.toLowerCase() === normalized);
    nameInput.setCustomValidity(exists ? "Oprema s tim nazivom već je na popisu." : "");
}

function checkField(field) {
    const text = errorMessage(field);
    const errorEl = document.querySelector(`#${field.id}-error`);
    if (errorEl) {
        errorEl.textContent = text;
    }
    const invalid = text !== "";
    field.setAttribute("aria-invalid", String(invalid));
    field.classList.toggle("field-error", invalid);
    return !invalid;
}

function clearFieldError(field) {
    if (field === nameInput) {
        checkUniqueName();
    }
    const errorEl = document.querySelector(`#${field.id}-error`);
    if (errorEl) {
        errorEl.textContent = "";
    }
    field.setAttribute("aria-invalid", "false");
    field.classList.remove("field-error");
}

const formFields = [nameInput, categoryInput, weightInput];

formFields.forEach((field) => {
    field.addEventListener("input", () => {
        clearFieldError(field);
    });
    field.addEventListener("change", () => {
        clearFieldError(field);
    });
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "";

    nameInput.value = nameInput.value.trim();
    checkUniqueName();

    const allValid = formFields.map((field) => checkField(field)).every(Boolean);
    if (!allValid) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    const newItem = {
        id: crypto.randomUUID(),
        name: String(data.name).trim(),
        category: String(data.category),
        weightKg: Number(data.weightKg),
        packed: packedInput.checked,
    };

    gear.push(newItem);
    render();

    message.textContent = `Dodano: ${newItem.name}`;
    form.reset();
    nameInput.focus();
});

searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    render();
});

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        searchInput.value = "";
        state.search = "";
        render();
    }
});

filterCategorySelect.addEventListener("change", (event) => {
    state.category = event.target.value;
    render();
});

sortBySelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
});

render();