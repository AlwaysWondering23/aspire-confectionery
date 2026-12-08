
const CART_KEY = "aspire-confectionery-cart";
const WHATSAPP_NUMBER = "917021497779";
const BUSINESS_EMAIL = "aspireconfectionary16@gmail.com";

let cart = [];



try {
    cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
} catch (error) {
    cart = [];
}


function formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}



function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
    showCart();
}



function updateCartCount() {
    const count = cart.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);

    document.querySelectorAll("[data-cart-count]").forEach(function (element) {
        element.textContent = count;
    });
}



function getProductDetails(form) {
    const flavour = form.querySelector('[name="flavour"]');
    const weight = form.querySelector('[name="weight"]');
    const packageChoice = form.querySelector('[name="package"]');

    const details = [];
    let price = null;

    if (flavour) {
        details.push(flavour.value);
    }

    if (weight) {
        const selectedWeight = weight.value;
        const selectedText = weight.options[weight.selectedIndex].textContent;

        details.push(selectedText);

        if (form.dataset.pricePerKg) {
            price = Number(form.dataset.pricePerKg) * Number(selectedWeight);
        }
    }

    if (packageChoice) {
        const selectedPackage = packageChoice.options[packageChoice.selectedIndex];

        details.push(selectedPackage.value);

        if (selectedPackage.dataset.price) {
            price = Number(selectedPackage.dataset.price);
        }
    }

    if (form.dataset.unitPrice) {
        price = Number(form.dataset.unitPrice);
    }

    if (form.dataset.priceConfirm === "true") {
        price = null;
    }

    return {
        details: details.join(" / "),
        price: price
    };
}



function addProduct(form) {
    const productName = form.dataset.product;
    const selection = getProductDetails(form);

    const existingItem = cart.find(function (item) {
        return item.name === productName &&
               item.details === selection.details;
    });

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: productName,
            details: selection.details,
            price: selection.price,
            quantity: 1
        });
    }

    saveCart();

    alert(productName + " added to your cart.");
}



function showCart() {
    const cartList = document.getElementById("cart-list");
    const subtotal = document.getElementById("cart-subtotal");

    if (!cartList) {
        return;
    }

    cartList.textContent = "";

    if (cart.length === 0) {
        const message = document.createElement("p");

        message.className = "empty-cart";
        message.textContent = "Your cart is currently empty.";

        cartList.appendChild(message);

        if (subtotal) {
            subtotal.textContent = "Known-price subtotal: ₹0";
        }

        return;
    }

    cart.forEach(function (item, index) {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const selection = document.createElement("p");
        selection.textContent = item.details || "Standard selection";

        const price = document.createElement("p");

        if (item.price === null) {
            price.textContent = "Price to be confirmed";
        } else {
            price.textContent = formatPrice(item.price) + " each";
        }

        details.appendChild(name);
        details.appendChild(selection);
        details.appendChild(price);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "−";
        minus.dataset.action = "minus";
        minus.dataset.index = index;
        minus.setAttribute("aria-label", "Decrease quantity");

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.dataset.action = "plus";
        plus.dataset.index = index;
        plus.setAttribute("aria-label", "Increase quantity");

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.className = "remove-item";
        remove.dataset.action = "remove";
        remove.dataset.index = index;

        controls.appendChild(minus);
        controls.appendChild(quantity);
        controls.appendChild(plus);
        controls.appendChild(remove);

        row.appendChild(details);
        row.appendChild(controls);

        cartList.appendChild(row);
    });

    const total = cart.reduce(function (sum, item) {
        if (item.price === null) {
            return sum;
        }

        return sum + item.price * item.quantity;
    }, 0);

    const hasUnconfirmedPrices = cart.some(function (item) {
        return item.price === null;
    });

    if (subtotal) {
        subtotal.textContent =
            "Known-price subtotal: " + formatPrice(total);

        if (hasUnconfirmedPrices) {
            subtotal.textContent += " · Some prices to be confirmed";
        }
    }
}

function changeCartItem(action, index) {
    const item = cart[index];

    if (!item) {
        return;
    }

    if (action === "plus") {
        item.quantity++;
    }

    if (action === "minus") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (action === "remove") {
        cart.splice(index, 1);
    }

    saveCart();
}



function createOrderMessage() {
    const form = document.getElementById("order-form");

    if (!form) {
        return null;
    }

    if (!form.reportValidity()) {
        return null;
    }

    if (cart.length === 0) {
        alert("Your cart is empty. Please add products first.");
        return null;
    }

    const formData = new FormData(form);

    const lines = [
        "Hello Aspire Confectionery!",
        "",
        "I would like to enquire about the following order.",
        "",
        "CUSTOMER DETAILS",
        "Name: " + formData.get("customerName"),
        "Phone: " + formData.get("customerPhone"),
        "Email: " + (formData.get("customerEmail") || "Not provided"),
        "Delivery location: " + (formData.get("deliveryLocation") || "To be discussed"),
        "",
        "ORDER DETAILS"
    ];

    cart.forEach(function (item) {
        lines.push("");
        lines.push(item.name);
        lines.push("Selection: " + (item.details || "Standard"));
        lines.push("Quantity: " + item.quantity);

        if (item.price === null) {
            lines.push("Price: To be confirmed");
        } else {
            lines.push("Unit price: " + formatPrice(item.price));
            lines.push(
                "Line total: " +
                formatPrice(item.price * item.quantity)
            );
        }
    });

    const total = cart.reduce(function (sum, item) {
        if (item.price === null) {
            return sum;
        }

        return sum + item.price * item.quantity;
    }, 0);

    lines.push("");
    lines.push("Known-price subtotal: " + formatPrice(total));
    lines.push("");
    lines.push(
        "Additional instructions: " +
        (formData.get("instructions") || "None")
    );

    lines.push("");
    lines.push(
        "Please confirm availability, final pricing, delivery charges and payment arrangements."
    );

    return lines.join("\n");
}



function sendOrder(method) {
    const message = createOrderMessage();

    if (!message) {
        return;
    }

    if (method === "whatsapp") {
        const url =
            "https://wa.me/" +
            WHATSAPP_NUMBER +
            "?text=" +
            encodeURIComponent(message);

        window.open(url, "_blank", "noopener");
    }

    if (method === "email") {
        const subject = "Aspire Confectionery Order Enquiry";

        const url =
            "mailto:" +
            BUSINESS_EMAIL +
            "?subject=" +
            encodeURIComponent(subject) +
            "&body=" +
            encodeURIComponent(message);

        window.location.href = url;
    }
}



document.addEventListener("DOMContentLoaded", function () {

    updateCartCount();
    showCart();

    document.addEventListener("submit", function (event) {
        const form = event.target.closest(".product-form");

        if (!form) {
            return;
        }

        event.preventDefault();
        addProduct(form);
    });

    document.addEventListener("click", function (event) {

        const cartButton = event.target.closest("[data-action]");

        if (cartButton) {
            changeCartItem(
                cartButton.dataset.action,
                Number(cartButton.dataset.index)
            );
        }

        const orderButton = event.target.closest("[data-order]");

        if (orderButton) {
            sendOrder(orderButton.dataset.order);
        }
    });

});