# To-Do List REST API — Setup & Database Configuration

## 1. Prerequisites
- Node.js v18 or later
- npm

## 2. Install dependencies
```bash
npm install
```

## 3. Configure environment variables
Copy the example environment file and adjust as needed:
```bash
cp .env.example .env
```

`.env` variables:

| Variable     | Description                                   | Default              |
|--------------|------------------------------------------------|-----------------------|
| `PORT`       | Port the Express server listens on              | `3000`                |
| `DB_STORAGE` | File path for the SQLite database               | `./data/todo.sqlite`  |

## 4. Database
This project uses **Sequelize** as its ORM (`config/database.js`). It ships configured
against **SQLite** so the project runs with zero external services — ideal for local
development, grading, and CI. Because Sequelize abstracts the SQL dialect, the exact
same models and routes work against **PostgreSQL** in production by changing only the
dialect block in `config/database.js`, for example:

```js
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
});
```

No manual schema creation is required — on startup, `server.js` calls
`sequelize.authenticate()` followed by `sequelize.sync()`, which creates the
`tasks` table automatically from the `Task` model (`models/Task.js`) if it does
not already exist.

## 5. Run the server
```bash
node server.js
```
You should see:
```
Database connection established and models synced.
To-Do API listening on http://localhost:3000
```

## 6. Test the endpoints
- Import `postman_collection.json` into Postman, **or**
- Open `api.http` in VS Code with the "REST Client" extension and click "Send Request"
  above each request block.

A quick smoke test with `curl`:
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries"}'
```

## 7. Project structure
```
todo-api/
├── config/database.js       # Sequelize connection
├── models/Task.js           # Task data model & validation
├── routes/tasks.js          # All 5 REST endpoints
├── middleware/errorHandler.js  # Global error handler
├── utils/ApiError.js        # Custom HTTP error class
├── server.js                # App entry point
├── postman_collection.json  # Postman collection
├── api.http                 # REST Client alternative
└── .env.example
```
