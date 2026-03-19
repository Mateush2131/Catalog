# Products Catalog API

FastAPI приложение для управления каталогом продуктов.

## Функциональность

- ✅ Создание продукта (POST /products)
- ✅ Получение списка продуктов с фильтрацией (GET /products)
- ✅ Получение продукта по ID (GET /products/{id})
- ✅ Полное обновление продукта (PUT /products/{id})
- ✅ Удаление продукта (DELETE /products/{id})

## Фильтрация

- `min_price` - минимальная цена
- `max_price` - максимальная цена
- `in_stock` - только в наличии (true/false)

## Валидация

- Название: 2-80 символов, уникальное
- Цена: >= 0
- min_price <= max_price

## Запуск

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload