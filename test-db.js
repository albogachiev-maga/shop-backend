const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'shop_user',
  password: 'mydb123',
  database: 'shop_db',
});

client.connect()
  .then(() => console.log('✅ Подключение успешно!'))
  .then(() => client.query('SELECT 1'))
  .then(res => console.log('Запрос:', res.rows))
  .catch(err => console.error('❌ Ошибка:', err.message))
  .finally(() => client.end());