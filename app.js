// 1. Данные
const products = [
    { id: 1, name: "Молоко Musaffo 3.2%", price: 12500, category: "milk", img: "https://placeholder.com", type: "sale" },
    { id: 2, name: "Говядина свежая", price: 98000, category: "meat", img: "https://placeholder.com", type: "hit" },
    { id: 3, name: "Coca-Cola 1.5L", price: 11500, category: "drinks", img: "https://placeholder.com", type: "" },
    { id: 4, name: "Батон нарезной", price: 3000, category: "bread", img: "https://placeholder.com", type: "" },
    { id: 5, name: "Сыр Гауда", price: 85000, category: "milk", img: "https://placeholder.com", type: "sale" },
    { id: 6, name: "Куриное филе", price: 48000, category: "meat", img: "https://placeholder.com", type: "" }
];

let wishlist = JSON.parse(localStorage.getItem('proMarketList')) || [];

// 2. Рендер товаров
function renderProducts(items) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = items.length ? '' : '<h3>Ничего не найдено</h3>';

    items.forEach(p => {
        const badge = p.type ? `<span class="badge ${p.type}">${p.type === 'sale' ? 'Скидка' : 'Хит'}</span>` : '';
        grid.innerHTML += `
            <div class="product-card">
                ${badge}
                <img src="${p.img}" alt="${p.name}">
                <p style="color:gray; font-size:12px;">${p.category.toUpperCase()}</p>
                <h4>${p.name}</h4>
                <p class="price">${p.price.toLocaleString()} сум</p>
                <button class="add-btn" onclick="addToWishlist(${p.id})">В список</button>
            </div>
        `;
    });
}

// 3. Поиск и Фильтры
document.getElementById('main-search').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(query));
    renderProducts(filtered);
});

const checks = document.querySelectorAll('.category-list input');
checks.forEach(c => {
    c.addEventListener('change', () => {
        const active = Array.from(checks).filter(i => i.checked).map(i => i.dataset.category);
        const filtered = active.length ? products.filter(p => active.includes(p.category)) : products;
        renderProducts(filtered);
    });
});

// 4. Список покупок
function addToWishlist(id) {
    
    if (!wishlist.find(p => p.id === id)) {
        wishlist.push(products.find(p => p.id === id));
        save();
    } else { alert("Уже в списке!"); }
}

function removeFromWishlist(id) {
    wishlist = wishlist.filter(p => p.id !== id);
    save();
    showWishlist();
}

function save() {
    localStorage.setItem('proMarketList', JSON.stringify(wishlist));
    document.getElementById('wishlist-btn').innerText = `⭐ Список (${wishlist.length})`;
}

function showWishlist() {
    const body = document.getElementById('modal-body');
    let total = 0;
    body.innerHTML = '<h2>Ваш список</h2>';
    
    if(!wishlist.length) body.innerHTML += '<p>Список пуст</p>';
    
    wishlist.forEach(p => {
        total += p.price;
        body.innerHTML += `
            <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>${p.name}</span>
                <span><strong>${p.price.toLocaleString()} сум</strong> 
                <button onclick="removeFromWishlist(${p.id})" style="border:none; background:none; cursor:pointer; color:red">✕</button></span>
            </div>`;
    });
    
    body.innerHTML += `<hr><h3>Итого: ${total.toLocaleString()} сум</h3>`;
    body.innerHTML += `<button class="add-btn" onclick="window.print()">Распечатать</button>`;
    document.getElementById('modal').style.display = 'block';
    body.innerHTML += `<button class="add-btn" style="background:#0088cc" onclick="sendToTelegram()">Отправить в Telegram</button>`;

}

// 5. Модалка
document.getElementById('wishlist-btn').onclick = showWishlist;
document.querySelector('.close-modal').onclick = () => document.getElementById('modal').style.display = 'none';
window.onclick = (e) => { if(e.target.id === 'modal') e.target.style.display = 'none'; }

// Старт
renderProducts(products);
save();
function sendToTelegram() {
    if (wishlist.length === 0) {
        alert("Список пуст!");
        return;
    }

    let message = "🛒 *Мой список покупок PRO Market:*\n\n";
    let total = 0;

    wishlist.forEach((item, index) => {
        message += `${index + 1}. ${item.name} — ${item.price.toLocaleString()} сум\n`;
        total += item.price;
    });

    message += `\n💰 *Итого: ${total.toLocaleString()} сум*`;

    // Кодируем текст для URL
    const encodedText = encodeURIComponent(message);
    // Ссылка на шеринг в телеграм
    const telegramUrl = `https://t.me{encodedText}`;

    window.open(telegramUrl, '_blank');
}
function sortProducts() {
    const sortType = document.getElementById('sort-select').value;
    let sortedArray = [...products]; // Копируем массив

    if (sortType === 'cheap') {
        sortedArray.sort((a, b) => a.price - b.price);
    } else if (sortType === 'expensive') {
        sortedArray.sort((a, b) => b.price - a.price);
    }

    renderProducts(sortedArray);
}
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Проверка сохраненной темы при загрузке
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
}
function generateCategories() {
    const categoryList = document.querySelector('.category-list');
    // Извлекаем все уникальные категории из массива товаров
    const uniqueCategories = [...new Set(products.map(p => p.category))];

    categoryList.innerHTML = ''; // Чистим старое
    uniqueCategories.forEach(cat => {
        categoryList.innerHTML += `
            <li>
                <label>
                    <input type="checkbox" data-category="${cat}" onchange="filterByCategory()"> 
                    ${cat.charAt(0).toUpperCase() + cat.slice(1)}
                </label>
            </li>
        `;
    });
}

// Вызовите её при загрузке
generateCategories();
window.onscroll = function() {
    const btn = document.getElementById("scrollToTop");
    if (document.documentElement.scrollTop > 300) {
        btn.style.display = "block";
    } else {
        btn.style.display = "none";
    }
};

document.getElementById("scrollToTop").onclick = function() {
    window.scrollTo({top: 0, behavior: 'smooth'});
};
const voiceBtn = document.getElementById('voice-search-btn');

voiceBtn.onclick = () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'ru-RU';
    recognition.start();

    showToast("Говорите название товара...");

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        searchInput.value = transcript;
        // Вызываем поиск
        const filtered = products.filter(p => p.name.toLowerCase().includes(transcript.toLowerCase()));
        renderProducts(filtered);
    };
};
function showRecipeIngredients(ingredients) {
    // Автоматически вставляем первое слово ингредиента в поиск
    const searchTerm = ingredients[0].split(' ')[0];
    searchInput.value = searchTerm;
    
    // Фильтруем товары
    const filtered = products.filter(p => 
        ingredients.some(ing => p.name.toLowerCase().includes(ing.toLowerCase().split(' ')[0]))
    );
    
    renderProducts(filtered);
    showToast(`Показаны продукты для рецепта!`);
    window.scrollTo({top: 0, behavior: 'smooth'}); // Скроллим вверх к результатам
}
