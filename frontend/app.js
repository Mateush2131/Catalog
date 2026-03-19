const API = 'http://localhost:8000/api';


let editingId = null;
let filters = {
    min_price: null,
    max_price: null,
    in_stock: null
};


const productForm = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const productId = document.getElementById('product-id');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const inStockCheckbox = document.getElementById('in-stock');
const formError = document.getElementById('form-error');
const productsList = document.getElementById('products-list');


const filterMinPrice = document.getElementById('filter-min-price');
const filterMaxPrice = document.getElementById('filter-max-price');
const filterInStock = document.getElementById('filter-in-stock');
const applyFiltersBtn = document.getElementById('apply-filters');
const clearFiltersBtn = document.getElementById('clear-filters');


async function api(path, options = {}) {
    const url = API + path;
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });

    if (res.status === 204) return null;

    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Ошибка сервера');
    return data;
}


async function loadProducts() {
    try {
       
        const params = new URLSearchParams();
        if (filters.min_price) params.append('min_price', filters.min_price);
        if (filters.max_price) params.append('max_price', filters.max_price);
        if (filters.in_stock !== null) params.append('in_stock', filters.in_stock);

        const query = params.toString() ? `?${params.toString()}` : '';
        const products = await api('/products/' + query);

        renderProducts(products);
    } catch (err) {
        productsList.innerHTML = `<div class="error">${err.message}</div>`;
    }
}


function renderProducts(products) {
    if (!products || products.length === 0) {
        productsList.innerHTML = '<div class="placeholder">Продукты не найдены</div>';
        return;
    }

    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-details">
                    <span class="product-price">${product.price.toLocaleString()} ₽</span>
                    <span class="product-stock ${product.in_stock ? 'in-stock' : 'out-of-stock'}">
                        ${product.in_stock ? 'В наличии' : 'Нет в наличии'}
                    </span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn btn-edit" onclick="editProduct(${product.id})">✏️</button>
                <button class="btn btn-danger" onclick="deleteProduct(${product.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}


productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';

    const productData = {
        name: nameInput.value.trim(),
        price: parseInt(priceInput.value),
        in_stock: inStockCheckbox.checked
    };

    try {
        if (editingId) {
     
            await api(`/products/${editingId}`, {
                method: 'PUT',
                body: JSON.stringify(productData)
            });
        } else {
      
            await api('/products/', {
                method: 'POST',
                body: JSON.stringify(productData)
            });
        }

  
        resetForm();

     
        await loadProducts();
    } catch (err) {
        formError.textContent = err.message;
    }
});

window.editProduct = async (id) => {
    try {
        const product = await api(`/products/${id}`);

        editingId = id;
        productId.value = id;
        nameInput.value = product.name;
        priceInput.value = product.price;
        inStockCheckbox.checked = product.in_stock;

        formTitle.textContent = '✏️ Редактировать продукт';
        submitBtn.textContent = 'Сохранить';
        cancelBtn.style.display = 'block';
    } catch (err) {
        alert(err.message);
    }
};


window.deleteProduct = async (id) => {
    if (!confirm('Вы уверены, что хотите удалить этот продукт?')) return;

    try {
        await api(`/products/${id}`, { method: 'DELETE' });
        await loadProducts();

    
        if (editingId === id) {
            resetForm();
        }
    } catch (err) {
        alert(err.message);
    }
};


function resetForm() {
    editingId = null;
    productId.value = '';
    nameInput.value = '';
    priceInput.value = '';
    inStockCheckbox.checked = true;
    formTitle.textContent = '➕ Добавить продукт';
    submitBtn.textContent = 'Добавить';
    cancelBtn.style.display = 'none';
    formError.textContent = '';
}


cancelBtn.addEventListener('click', resetForm);


applyFiltersBtn.addEventListener('click', () => {
    filters = {
        min_price: filterMinPrice.value ? parseInt(filterMinPrice.value) : null,
        max_price: filterMaxPrice.value ? parseInt(filterMaxPrice.value) : null,
        in_stock: filterInStock.checked ? true : null
    };


    if (filters.min_price && filters.max_price && filters.min_price > filters.max_price) {
        alert('Минимальная цена не может быть больше максимальной');
        return;
    }

    loadProducts();
});


clearFiltersBtn.addEventListener('click', () => {
    filterMinPrice.value = '';
    filterMaxPrice.value = '';
    filterInStock.checked = false;
    filters = { min_price: null, max_price: null, in_stock: null };
    loadProducts();
});


loadProducts();