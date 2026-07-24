# Moon E-Commerce Server

Backend API server for the Moon e-commerce platform, built with **Express 5** and **MongoDB**.

## Prerequisites

- [Node.js](https://nodejs.org/) v20+
- [MongoDB](https://www.mongodb.com/) (local instance or Atlas cluster)

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd moon-ecommerce-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example
```

### 4. Start the development server

```bash
npm run dev
```

## Available Scripts

| Script          | Command             | Description                              |
| --------------- | -------------------- | ---------------------------------------- |
| `npm run dev`   | `node --watch index.js` | Start dev server with auto-restart    |
| `npm start`     | `node index.js`         | Start production server               |
| `npm test`      | —                       | Run tests *(not yet configured)*       |

## Project Structure

```
moon-ecommerce-server/
├── config/
│   └── config.js            # Environment variable loader (dotenv)
├── controllers/             # Route handler logic
├── middlewares/
│   └── error.midleware.js   # Global error handler + AppError class
├── routes/                  # Express route definitions
├── index.js                 # Entry point – DB connection & server startup
├── server.js                # Express app setup (middleware, routes, error handler)
├── .env.example             # Template for environment variables
├── .gitignore
└── package.json
```

## Contributing

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Follow existing code patterns (ES modules, named exports, consistent error handling).
3. Test your changes locally before pushing.
4. Open a pull request with a clear description of what changed and why.

### Code Style

- **ES Modules** — use `import` / `export`, not `require()`.
- **Async/await** — prefer over raw Promises.
- **AppError** — always throw `AppError` for user-facing errors; don't send raw `res.status().json()` in error paths.

## License

ISC
# MoonEcommerceServer
