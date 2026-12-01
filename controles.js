
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. RÉCUPÉRATION DES ÉLÉMENTS HTML
    // =====================================

    const get = (id) => document.getElementById(id);

    const cartToggle = get("cartToggle");
    const cartSidebar = get("cartSidebar");
    const closeCart = get("closeCart");
    const cartItems = get("cartItems");
    const cartCount = get("cartCount");

    const subtotalElement = get("subtotal");
    const deliveryElement = get("delivery");
    const cartTotalElement = get("cartTotal");

    const checkoutBtn = get("checkoutBtn");
    const clearCartBtn = get("clearCart");
    const continueShopping = get("continueShopping");

    const productsGrid = get("productsGrid");
    const searchInput = get("searchInput");
    const categoryFilter = get("categoryFilter");
    const priceFilter = get("priceFilter");

    const accountModal = get("accountModal");
    const openAccount = get("openAccount");
    const closeAccount = get("closeAccount");
    const accountForm = get("accountForm");

    const checkoutModal = get("checkoutModal");
    const closeCheckout = get("closeCheckout");
    const checkoutForm = get("checkoutForm");
    const checkoutTotal = get("checkoutTotal");

    const paymentMethod = get("paymentMethod");
    const cardFields = get("cardFields");

    const successModal = get("successModal");
    const closeSuccess = get("closeSuccess");
    const createAccountAfterOrder = get("createAccountAfterOrder");
    const skipAccount = get("skipAccount");


    // =====================================
    // 2. INITIALISATION DU PANIER
    // =====================================

    let cart = [];

    try {
        const savedCart = JSON.parse(localStorage.getItem("laveraCart"));

        if (Array.isArray(savedCart)) {
            cart = savedCart;
        }
    } catch (error) {
        cart = [];
    }

    function saveCart() {
        localStorage.setItem("laveraCart", JSON.stringify(cart));
    }


    // =====================================
    // 3. FORMATAGE DES PRIX
    // =====================================

    function formatPrice(price) {
        return Number(price).toFixed(2) + " DT";
    }


    // =====================================
    // 4. AFFICHAGE DU PANIER
    // =====================================

    function displayCart() {

        cartItems.innerHTML = "";

        if (cart.length === 0) {

            cartItems.innerHTML = `
                <div class="empty-cart">
                    <span>🛍️</span>
                    <h3>Votre panier est vide</h3>
                    <p>Ajoutez vos articles préférés.</p>
                </div>
            `;

        } else {

            cart.forEach(function (item) {

                const itemElement = document.createElement("div");

                itemElement.className = "cart-item";

                itemElement.innerHTML = `
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>${formatPrice(item.price)}</p>

                        <div class="quantity-controls">

                            <button class="quantity-minus"
                                data-id="${item.id}">−</button>

                            <span>${item.quantity}</span>

                            <button class="quantity-plus"
                                data-id="${item.id}">+</button>

                        </div>
                    </div>

                    <div class="cart-item-actions">

                        <strong>
                            ${formatPrice(item.price * item.quantity)}
                        </strong>

                        <button class="remove-item"
                            data-id="${item.id}">
                            Supprimer
                        </button>

                    </div>
                `;

                cartItems.appendChild(itemElement);

            });

        }

        updateCartTotal();
    }


    // =====================================
    // 5. CALCUL DU TOTAL
    // =====================================

    function updateCartTotal() {

        let totalQuantity = 0;
        let subtotal = 0;

        cart.forEach(function (item) {

            totalQuantity += item.quantity;

            subtotal += item.price * item.quantity;

        });

        cartCount.textContent = totalQuantity;

        subtotalElement.textContent = formatPrice(subtotal);

        // Les frais de livraison sont à confirmer.
        deliveryElement.textContent = "À confirmer";

        // Le total affiché correspond au sous-total des produits.
        cartTotalElement.textContent = formatPrice(subtotal);

        checkoutTotal.textContent = formatPrice(subtotal);

    }


    // =====================================
    // 6. AJOUTER UN PRODUIT AU PANIER
    // =====================================

    productsGrid.addEventListener("click", function (event) {

        const button = event.target.closest(".add-to-cart");

        if (!button) {
            return;
        }

        const productCard = button.closest(".product-card");

        if (!productCard) {
            return;
        }

        const id = productCard.dataset.id;
        const name = productCard.dataset.name;
        const price = Number(productCard.dataset.price);

        if (!id || !name || !Number.isFinite(price)) {
            return;
        }

        const existingProduct = cart.find(function (item) {
            return item.id === id;
        });

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });

        }

        saveCart();
        displayCart();

        button.textContent = "Ajouté ✓";

        setTimeout(function () {
            button.textContent = "Ajouter au panier";
        }, 1000);

    });


    // =====================================
    // 7. AUGMENTER / DIMINUER / SUPPRIMER
    // =====================================

    cartItems.addEventListener("click", function (event) {

        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const id = button.dataset.id;

        if (!id) {
            return;
        }

        const product = cart.find(function (item) {
            return item.id === id;
        });

        if (!product) {
            return;
        }

        // Augmenter la quantité
        if (button.classList.contains("quantity-plus")) {

            product.quantity++;

        }

        // Diminuer la quantité
        else if (button.classList.contains("quantity-minus")) {

            product.quantity--;

            if (product.quantity <= 0) {

                cart = cart.filter(function (item) {
                    return item.id !== id;
                });

            }

        }

        // Supprimer un produit
        else if (button.classList.contains("remove-item")) {

            cart = cart.filter(function (item) {
                return item.id !== id;
            });

        } else {
            return;
        }

        saveCart();
        displayCart();

    });


    // =====================================
    // 8. OUVRIR ET FERMER LE PANIER
    // =====================================

    cartToggle.addEventListener("click", function () {

        cartSidebar.classList.remove("closed");

    });

    closeCart.addEventListener("click", function () {

        cartSidebar.classList.add("closed");

    });

    continueShopping.addEventListener("click", function () {

        cartSidebar.classList.add("closed");

    });


    // =====================================
    // 9. VIDER LE PANIER
    // =====================================

    clearCartBtn.addEventListener("click", function () {

        if (cart.length === 0) {

            alert("Votre panier est déjà vide.");

            return;
        }

        const confirmation = confirm(
            "Voulez-vous vraiment vider votre panier ?"
        );

        if (confirmation) {

            cart = [];

            saveCart();
            displayCart();

        }

    });


    // =====================================
    // 10. RECHERCHE ET FILTRES
    // =====================================

    function filterProducts() {

        const searchText = searchInput.value.toLowerCase().trim();

        const selectedCategory = categoryFilter.value;

        const selectedPrice = priceFilter.value;

        const products = document.querySelectorAll(".product-card");

        products.forEach(function (product) {

            const name = product.dataset.name.toLowerCase();

            const category = product.dataset.category;

            const price = Number(product.dataset.price);

            // Recherche par nom
            const matchesSearch = name.includes(searchText);

            // Filtre par catégorie
            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            // Filtre par prix
            let matchesPrice = true;

            if (selectedPrice === "low") {

                matchesPrice = price < 20;

            } else if (selectedPrice === "medium") {

                matchesPrice = price >= 20 && price <= 40;

            } else if (selectedPrice === "high") {

                matchesPrice = price > 40;

            }

            // Affichage ou masquage
            if (matchesSearch && matchesCategory && matchesPrice) {

                product.style.display = "";

            } else {

                product.style.display = "none";

            }

        });

    }

    searchInput.addEventListener("input", filterProducts);

    categoryFilter.addEventListener("change", filterProducts);

    priceFilter.addEventListener("change", filterProducts);


    // =====================================
    // 11. FILTRER PAR CATÉGORIE
    // =====================================

    document.querySelectorAll(".category-card").forEach(function (card) {

        card.addEventListener("click", function () {

            const category = card.dataset.category;

            categoryFilter.value = category;

            filterProducts();

        });

    });


    // =====================================
    // 12. OUVRIR ET FERMER LE COMPTE
    // =====================================

    openAccount.addEventListener("click", function () {

        accountModal.classList.add("active");

    });

    closeAccount.addEventListener("click", function () {

        accountModal.classList.remove("active");

    });


    // =====================================
    // 13. CRÉATION DU COMPTE
    // =====================================

    accountForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = get("accountName").value.trim();

        const email = get("accountEmail").value.trim();

        const phone = get("accountPhone").value.trim();

        const password = get("accountPassword").value;

        if (!name || !email || !phone || !password) {

            alert("Veuillez remplir tous les champs.");

            return;
        }

        if (password.length < 6) {

            alert("Le mot de passe doit contenir au moins 6 caractères.");

            return;
        }

        // Démonstration : on ne sauvegarde pas le mot de passe.
        const account = {
            name: name,
            email: email,
            phone: phone
        };

        localStorage.setItem(
            "laveraAccount",
            JSON.stringify(account)
        );

        alert("Votre compte a été créé avec succès ! Bienvenue chez LAVERA ❤️");

        accountForm.reset();

        accountModal.classList.remove("active");

    });


    // =====================================
    // 14. OUVRIR LA PAGE DE COMMANDE
    // =====================================

    checkoutBtn.addEventListener("click", function () {

        if (cart.length === 0) {

            alert("Votre panier est vide. Ajoutez des produits avant de commander.");

            return;
        }

        updateCartTotal();

        cartSidebar.classList.add("closed");

        checkoutModal.classList.add("active");

    });


    // =====================================
    // 15. FERMER LA PAGE DE COMMANDE
    // =====================================

    closeCheckout.addEventListener("click", function () {

        checkoutModal.classList.remove("active");

    });


    // =====================================
    // 16. MODE DE PAIEMENT
    // =====================================

    function updatePaymentFields() {

        if (paymentMethod.value === "card") {

            cardFields.style.display = "block";

        } else {

            cardFields.style.display = "none";

        }

    }

    paymentMethod.addEventListener("change", updatePaymentFields);

    updatePaymentFields();


    // =====================================
    // 17. CONFIRMER LA COMMANDE
    // =====================================

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (cart.length === 0) {

            alert("Votre panier est vide.");

            checkoutModal.classList.remove("active");

            return;
        }

        if (paymentMethod.value === "card") {

            alert(
                "Le paiement par carte est uniquement une simulation dans ce projet."
            );

        }

        const customer = {

            name: get("customerName").value.trim(),

            phone: get("customerPhone").value.trim(),

            email: get("customerEmail").value.trim(),

            address: get("customerAddress").value.trim(),

            city: get("customerCity").value.trim(),

            payment: paymentMethod.value

        };

        const order = {

            customer: customer,

            products: cart.map(function (item) {

                return {
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                };

            }),

            total: cart.reduce(function (sum, item) {

                return sum + item.price * item.quantity;

            }, 0),

            date: new Date().toLocaleString("fr-FR")

        };

        // Sauvegarder la commande pour la démonstration
        let orders = [];

        try {

            orders = JSON.parse(localStorage.getItem("laveraOrders")) || [];

            if (!Array.isArray(orders)) {
                orders = [];
            }

        } catch (error) {

            orders = [];

        }

        orders.push(order);

        localStorage.setItem(
            "laveraOrders",
            JSON.stringify(orders)
        );

        // Vider le panier après la commande
        cart = [];

        saveCart();

        displayCart();

        checkoutForm.reset();

        updatePaymentFields();

        checkoutModal.classList.remove("active");

        successModal.classList.add("active");

    });


    // =====================================
    // 18. FERMER LA FENÊTRE DE SUCCÈS
    // =====================================

    closeSuccess.addEventListener("click", function () {

        successModal.classList.remove("active");

    });

    skipAccount.addEventListener("click", function () {

        successModal.classList.remove("active");

    });


    // =====================================
    // 19. CRÉER UN COMPTE APRÈS LA COMMANDE
    // =====================================

    createAccountAfterOrder.addEventListener("click", function () {

        successModal.classList.remove("active");

        accountModal.classList.add("active");

    });


    // =====================================
    // 20. FERMER LES MODALS EN CLIQUANT DEHORS
    // =====================================

    [accountModal, checkoutModal, successModal].forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {

                modal.classList.remove("active");

            }

        });

    });


    // =====================================
    // 21. INITIALISATION
    // =====================================

    displayCart();

    console.log("LAVERA : JavaScript chargé avec succès ❤️");

});
