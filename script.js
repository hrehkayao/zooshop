import { PRODUCTS } from "./product.js";

console.log("PRODUCTS:", typeof PRODUCTS, PRODUCTS);

document.addEventListener('DOMContentLoaded', function () {

    // ====== БУРГЕР ======
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');

    if (burger && nav) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('active');
            burger.textContent = nav.classList.contains('active') ? '✕' : '☰';
        });

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
                burger.textContent = '☰';
            });
        });
    }

    // ===== КОРЗИНА =====
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartBadge = document.getElementById('cart-count');
        if (cartBadge) {
            cartBadge.textContent = count;
            cartBadge.style.display = count > 0 ? 'block' : 'none';
        }
    }

    // ===== РЕНДЕР ТОВАРІВ =====
    const productGrid = document.getElementById("product-grid");

    function renderProducts(list) {
        if (!productGrid) return;
        productGrid.innerHTML = "";

        list.forEach(product => {
            const card = document.createElement("div");
            card.classList.add("product-card");

            card.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="price">${product.price} грн</p>
                <button class="buy" data-id="${product.id}">Купити</button>
            `;

            productGrid.appendChild(card);
        });

        attachBuyButtons();
    }

    // === ПОШУК І СОРТУВАННЯ ===
    let productsList = PRODUCTS.slice();
    let searchQuery = "";
    let sortOption = "";

    function updateProductList() {
        let filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        if (sortOption === "price-low") filtered.sort((a,b)=>a.price-b.price);
        if (sortOption === "price-high") filtered.sort((a,b)=>b.price-a.price);
        if (sortOption === "name") filtered.sort((a,b)=>a.name.localeCompare(b.name, 'uk'));
        renderProducts(filtered);
    }

    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    if(searchInput) {
      searchInput.addEventListener('input', function(){
        searchQuery = this.value;
        updateProductList();
      });
    }
    if(sortSelect) {
      sortSelect.addEventListener('change', function(){
        sortOption = this.value;
        updateProductList();
      });
    }

    // з самого початку показуємо всі
    updateProductList();

    // ===== КУПИТИ =====
    function attachBuyButtons() {
        document.querySelectorAll('.buy').forEach(button => {
            button.addEventListener('click', function () {
                const product = PRODUCTS.find(p => p.id === this.dataset.id);
                const existingItem = cart.find(item => item.id === product.id);

                if (existingItem) {
                    existingItem.quantity++;
                } else {
                    cart.push({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1
                    });
                }

                saveCart();

                this.style.background = '#00aa00';
                this.textContent = '✓ У кошику';
                setTimeout(() => {
                    this.style.background = '#009900';
                    this.textContent = 'Купити';
                }, 1200);
            });
        });
    }

    updateCartCount();

    // ===== МІНІ-КОШИК ДЛЯ shop.html =====
    const miniCart = document.getElementById('mini-cart');
    function renderMiniCart() {
        if (!miniCart) return;
        if (!cart.length) {
            miniCart.innerHTML = "<h4>Кошик</h4><div style='color:#888;font-size:15px;'>Кошик порожній</div>";
            return;
        }
        miniCart.innerHTML = `
          <h4>Кошик</h4>
          <ul>
            ${cart.map(item => `<li>${item.name} <span>x${item.quantity}</span></li>`).join('')}
          </ul>
          <div class="mini-total">Разом: <b>${cart.reduce((s, i) => s + i.price * i.quantity, 0)}</b> грн</div>
          <a href="cart.html" class="mini-cart-btn">Перейти до кошика</a>
        `;
    }
    renderMiniCart();
    // Перерисовать мини-корзину при изменении
    window.addEventListener('storage', function(e){ if(e.key==="cart") { cart = JSON.parse(localStorage.getItem('cart'))||[]; renderMiniCart(); }});
    // saveCart теперь также обновляет мини-корзину
    const prevSaveCart = saveCart;
    saveCart = function() { prevSaveCart(); renderMiniCart(); };

    // ===== МОДАЛЬНЕ ВІКНО КОШИКА =====
    const modalOverlay = document.getElementById('modal-cart');
    const modalContent = document.getElementById('modal-cart-content');
    function renderModalCart() {
        if (!modalContent) return;
        if (!cart.length) {
            modalContent.innerHTML = "<div style='color:#888;font-size:17px;'>Кошик порожній</div>";
            return;
        }
        modalContent.innerHTML = `
         <table style='width:100%;margin-bottom:17px;font-size:16px;'>
         ${cart.map(item => `
          <tr><td>${item.name} <span style='color:#aaa;font-size:14px;'>(x${item.quantity})</span></td><td style='text-align:right;'>${item.price*item.quantity} грн</td></tr>
         `).join('')}
         </table>
         <div class='mini-total' style='margin-bottom:17px;'>Разом: <b>${cart.reduce((s,i)=>s+i.price*i.quantity,0)}</b> грн</div>
         <div style='display:flex;gap:12px;'><a href='checkout.html' id='checkout-btn' class='btn' style='width:100%;max-width:210px;margin:0 auto 0 0;text-align:center;font-size:17px;'>Оформити замовлення</a>
         <button id='clear-cart-btn' class='btn' style='background:linear-gradient(135deg,#e74c3c 0%,#ff9800 100%);color:#fff;font-size:16px;padding:12px 20px;border:none;border-radius:8px;cursor:pointer;font-weight:700;'>Очистити</button></div>
        `;
        var clearBtn = document.getElementById('clear-cart-btn');
        if (clearBtn) {
          clearBtn.onclick = function() {
            cart = [];
            localStorage.setItem('cart','[]');
            updateCartCount();
            renderMiniCart && renderMiniCart();
            renderModalCart();
          };
        }
    }
    function openCartModal() { if(modalOverlay){renderModalCart();modalOverlay.style.display='flex';document.body.style.overflow='hidden';} }
    function closeCartModal() { if(modalOverlay){modalOverlay.style.display='none';document.body.style.overflow='';} }
    if(document.getElementById('close-cart-modal')){
      document.getElementById('close-cart-modal').onclick=closeCartModal;
    }
    // открыть модалку по клику на иконку корзины
    (function setCartTriggers(){
      document.querySelectorAll('a[href="cart.html"]').forEach(a=>{
        a.onclick = function(e){e.preventDefault();openCartModal();};
      })
    })();
    // закрытие по клику вне окна
    if(modalOverlay){
      modalOverlay.onclick = function(e){if(e.target===modalOverlay)closeCartModal();};
    }
    // обновить модалку при изменении корзины
    window.addEventListener('storage', function(e){if(e.key==="cart"){cart=JSON.parse(localStorage.getItem('cart'))||[];renderModalCart();}});
    const prevSaveCart2=saveCart; saveCart=function(){prevSaveCart2();renderMiniCart();renderModalCart();}
    // Ініціалізація модалки
    renderModalCart();

    // Акція для котів: якщо хеш #catFilter — застосувати фільтр cat
    if (window.location.hash === '#catFilter') {
      setTimeout(function(){
        const catCheckbox = document.querySelector('.sidebar-filters input[type="checkbox"][value="cat"]');
        if (catCheckbox && !catCheckbox.checked) {
            catCheckbox.checked = true;
            // додати логіку обробки застосування фільтра cat
            if (typeof triggerProductFilters === 'function') triggerProductFilters();
        }
      }, 80);
    }

    // ДОДАТИ базову фільтрацію за чекбоксами (тільки для shop.html)
    function triggerProductFilters() {
        let filtered = PRODUCTS.filter(p => {
            // Фільтруємо за твариною:
            const checkedAnimals = Array.from(document.querySelectorAll('.sidebar-filters input[type="checkbox"]:checked')).map(cb => cb.value);
            if (checkedAnimals.length && !checkedAnimals.includes(p.category)) return false;
            // Фільтр за брендом
            const brandVal = document.getElementById('brand-select')?.value;
            if (brandVal && p.brand !== brandVal) return false;
            // Фільтр за пошуком
            if (!p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
        if (sortOption === "price-low") filtered.sort((a,b)=>a.price-b.price);
        if (sortOption === "price-high") filtered.sort((a,b)=>b.price-a.price);
        if (sortOption === "name") filtered.sort((a,b)=>a.name.localeCompare(b.name, 'uk'));
        renderProducts(filtered);
    }
    // Навісити події на фільтри
    document.querySelectorAll('.sidebar-filters input[type="checkbox"]').forEach(cb => cb.addEventListener('change', triggerProductFilters));
    document.getElementById('brand-select')?.addEventListener('change', triggerProductFilters);
    // Cумісність з пошуком і сортуванням
    const oldUpdateProductList = updateProductList;
    updateProductList = function(){ triggerProductFilters(); };
});
