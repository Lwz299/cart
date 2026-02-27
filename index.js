const SHIPPING_FEE = 15;
const DEFAULT_IMAGE_LINKS = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=800&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80&auto=format&fit=crop"
];

const PROMO_CODES = {
  SAVE10: { type: "percentage", value: 10 },
  SAVE20: { type: "percentage", value: 20 },
  WELCOME: { type: "percentage", value: 15 },
  DEAL30: { type: "percentage", value: 30 },
  FREESHIP: { type: "shipping", value: SHIPPING_FEE },
  FLAT50: { type: "fixed", value: 50 }
};

let cartItems = [
  {
    id: Date.now(),
    name: "Wireless Headphones",
    price: 120,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop",
    description: "Over-ear Bluetooth headphones with active noise cancellation.",
    orderLimit: 5,
    quantity: 1
  },
  {
    id: Date.now() + 1,
    name: "Smart Watch",
    price: 89,
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop",
    description: "Water-resistant smart watch with heart-rate and sleep tracking.",
    orderLimit: 3,
    quantity: 1
  },
  {
    id: Date.now() + 2,
    name: "Mechanical Keyboard",
    price: 65,
    image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=800&q=80&auto=format&fit=crop",
    description: "RGB backlit keyboard with tactile switches for productivity and gaming.",
    orderLimit: 4,
    quantity: 2
  }
];

let appliedPromoCode = null;
let editingItemId = null;

const cartList = document.getElementById("cart-list");
const emptyState = document.getElementById("empty-state");
const addItemBtn = document.getElementById("add-item-btn");
const itemModal = document.getElementById("item-modal");
const modalTitle = document.getElementById("modal-title");
const itemForm = document.getElementById("item-form");
const itemIdInput = document.getElementById("item-id");
const itemNameInput = document.getElementById("item-name");
const itemPriceInput = document.getElementById("item-price");
const itemLimitInput = document.getElementById("item-limit");
const itemImageInput = document.getElementById("item-image");
const itemDescriptionInput = document.getElementById("item-description");
const promoInput = document.getElementById("promo-input");
const applyPromoBtn = document.getElementById("apply-promo-btn");
const removePromoBtn = document.getElementById("remove-promo-btn");
const appliedPromoWrapper = document.getElementById("applied-promo-wrapper");
const appliedPromoLabel = document.getElementById("applied-promo-label");
const subtotalAmount = document.getElementById("subtotal-amount");
const shippingAmount = document.getElementById("shipping-amount");
const discountAmount = document.getElementById("discount-amount");
const totalAmount = document.getElementById("total-amount");

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getCartSubtotal() {
  return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function calculateTotals() {
  const subtotal = getCartSubtotal();
  const shipping = cartItems.length ? SHIPPING_FEE : 0;
  let discount = 0;

  if (appliedPromoCode) {
    const promo = PROMO_CODES[appliedPromoCode];
    if (promo) {
      if (promo.type === "percentage") {
        discount = (subtotal * promo.value) / 100;
      } else if (promo.type === "fixed") {
        discount = Math.min(promo.value, subtotal);
      } else if (promo.type === "shipping") {
        discount = Math.min(shipping, promo.value);
      }
    }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  subtotalAmount.textContent = formatCurrency(subtotal);
  shippingAmount.textContent = formatCurrency(shipping);
  discountAmount.textContent = `-${formatCurrency(discount)}`;
  totalAmount.textContent = formatCurrency(total);
}

function renderCartItems() {
  if (!cartItems.length) {
    cartList.innerHTML = "";
    emptyState.classList.remove("hidden");
    calculateTotals();
    return;
  }

  emptyState.classList.add("hidden");

  cartList.innerHTML = cartItems
    .map((item) => {
      const itemTotal = item.price * item.quantity;
      return `
        <article class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div class="flex flex-col gap-4 p-4 sm:flex-row">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="h-36 w-full rounded-xl object-cover sm:h-28 sm:w-40" />
            <div class="flex-1">
              <div class="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-base font-semibold">${escapeHtml(item.name)}</h3>
                  <p class="line-clamp-2 text-sm text-slate-600">${escapeHtml(item.description)}</p>
                </div>
                <div class="flex items-center gap-1">
                  <button
                    class="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    data-action="edit"
                    data-id="${item.id}"
                    aria-label="Edit item"
                  >
                    ✏️
                  </button>
                  <button
                    class="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                    data-action="delete"
                    data-id="${item.id}"
                    aria-label="Delete item"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="text-sm text-slate-600">${formatCurrency(item.price)} each</span>
                  <div class="flex items-center rounded-lg border border-slate-300">
                    <button class="px-3 py-1.5 hover:bg-slate-50" data-action="decrement" data-id="${item.id}">-</button>
                    <span class="min-w-10 px-2 text-center text-sm">${item.quantity}</span>
                    <button class="px-3 py-1.5 hover:bg-slate-50" data-action="increment" data-id="${item.id}">+</button>
                  </div>
                  <span class="text-xs text-slate-500">Max: ${item.orderLimit}</span>
                </div>
                <strong>${formatCurrency(itemTotal)}</strong>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  calculateTotals();
}

function showItemModal() {
  if (typeof itemModal.showPopover === "function") {
    if (itemModal.matches(":popover-open")) {
      return;
    }
    itemModal.showPopover();
  } else {
    itemModal.style.display = "block";
  }
}

function hideItemModal() {
  if (typeof itemModal.hidePopover === "function") {
    if (!itemModal.matches(":popover-open")) {
      return;
    }
    itemModal.hidePopover();
  } else {
    itemModal.style.display = "none";
  }
}

function resetForm() {
  itemForm.reset();
  itemIdInput.value = "";
  editingItemId = null;
  modalTitle.textContent = "Add Item";
  itemImageInput.value = DEFAULT_IMAGE_LINKS[0];
}

function fillFormForEdit(itemId) {
  const item = cartItems.find((entry) => entry.id === itemId);
  if (!item) {
    return;
  }

  editingItemId = item.id;
  itemIdInput.value = item.id;
  itemNameInput.value = item.name;
  itemPriceInput.value = String(item.price);
  itemLimitInput.value = String(item.orderLimit);
  itemImageInput.value = item.image;
  itemDescriptionInput.value = item.description;
  modalTitle.textContent = "Edit Item";
  showItemModal();
}

function createItem(data) {
  const newItem = {
    id: Date.now(),
    name: data.name,
    price: data.price,
    image: data.image,
    description: data.description,
    orderLimit: data.orderLimit,
    quantity: 1
  };

  cartItems.unshift(newItem);
}

function updateItem(itemId, data) {
  cartItems = cartItems.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    return {
      ...item,
      name: data.name,
      price: data.price,
      image: data.image,
      description: data.description,
      orderLimit: data.orderLimit,
      quantity: Math.min(item.quantity, data.orderLimit)
    };
  });
}

function deleteItem(itemId) {
  cartItems = cartItems.filter((item) => item.id !== itemId);
}

function updateItemQuantity(itemId, delta) {
  const item = cartItems.find((entry) => entry.id === itemId);
  if (!item) {
    return;
  }

  const newQuantity = item.quantity + delta;
  if (newQuantity < 1) {
    return;
  }

  if (newQuantity > item.orderLimit) {
    window.alert(`Order limit reached for "${item.name}". Maximum allowed is ${item.orderLimit}.`);
    return;
  }

  item.quantity = newQuantity;
  renderCartItems();
}

function applyPromoCode() {
  const code = promoInput.value.trim().toUpperCase();
  if (!code) {
    window.alert("Please enter a promo code.");
    return;
  }

  if (!PROMO_CODES[code]) {
    window.alert("Invalid promo code.");
    return;
  }

  appliedPromoCode = code;
  appliedPromoLabel.textContent = `${code} applied`;
  appliedPromoWrapper.classList.remove("hidden");
  promoInput.value = "";
  calculateTotals();
}

function removePromoCode() {
  appliedPromoCode = null;
  appliedPromoWrapper.classList.add("hidden");
  appliedPromoLabel.textContent = "";
  calculateTotals();
}

addItemBtn.addEventListener("click", () => {
  resetForm();
  showItemModal();
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = {
    name: itemNameInput.value.trim(),
    price: Number(itemPriceInput.value),
    orderLimit: Number(itemLimitInput.value),
    image: itemImageInput.value.trim(),
    description: itemDescriptionInput.value.trim()
  };

  if (!formData.name || !formData.image || !formData.description) {
    window.alert("All fields are required.");
    return;
  }

  if (Number.isNaN(formData.price) || formData.price <= 0) {
    window.alert("Price must be greater than 0.");
    return;
  }

  if (!Number.isInteger(formData.orderLimit) || formData.orderLimit < 1) {
    window.alert("Order limit must be at least 1.");
    return;
  }

  if (editingItemId) {
    updateItem(editingItemId, formData);
  } else {
    createItem(formData);
  }

  hideItemModal();
  resetForm();
  renderCartItems();
});

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const action = button.getAttribute("data-action");
  const itemId = Number(button.getAttribute("data-id"));
  if (!action || Number.isNaN(itemId)) {
    return;
  }

  if (action === "increment") {
    updateItemQuantity(itemId, 1);
  } else if (action === "decrement") {
    updateItemQuantity(itemId, -1);
  } else if (action === "edit") {
    fillFormForEdit(itemId);
  } else if (action === "delete") {
    const isConfirmed = window.confirm("Are you sure you want to delete this item?");
    if (isConfirmed) {
      deleteItem(itemId);
      renderCartItems();
    }
  }
});

applyPromoBtn.addEventListener("click", applyPromoCode);
removePromoBtn.addEventListener("click", removePromoCode);

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-default-image]");
  if (!button) {
    return;
  }

  const imageIndex = Number(button.getAttribute("data-default-image"));
  if (Number.isNaN(imageIndex) || !DEFAULT_IMAGE_LINKS[imageIndex]) {
    return;
  }

  itemImageInput.value = DEFAULT_IMAGE_LINKS[imageIndex];
});

renderCartItems();
