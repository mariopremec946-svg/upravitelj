export function errorMessage(field) {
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

export function checkUniqueName(nameInput, gear) {
    const normalized = nameInput.value.trim().toLowerCase();
    const exists = gear.some((item) => item.name.toLowerCase() === normalized);
    nameInput.setCustomValidity(exists ? "Oprema s tim nazivom već je na popisu." : "");
}

export function checkField(field) {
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

export function clearFieldError(field, nameInput, gear) {
    if (field === nameInput) {
        checkUniqueName(nameInput, gear);
    }
    const errorEl = document.querySelector(`#${field.id}-error`);
    if (errorEl) {
        errorEl.textContent = "";
    }
    field.setAttribute("aria-invalid", "false");
    field.classList.remove("field-error");
}

export function validateForm(fields, nameInput, gear) {
    nameInput.value = nameInput.value.trim();
    checkUniqueName(nameInput, gear);

    return fields.map((field) => checkField(field)).every(Boolean);
}