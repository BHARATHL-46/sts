# sts

🚀 **sts** is a modern, modular project designed to provide a foundation for building applications with a Node.js backend and a React (Vite) frontend.

---

## 📖 Introduction

**sts** offers a scalable structure for developing and deploying applications. The backend leverages Express.js to provide robust API endpoints and metrics tracking, while the frontend uses React with Vite for a lightning-fast developer experience. This project is organized for clarity and easier extension, making it a great starting point for your next app.

---

## ✨ Features

- **Node.js Express Backend**
  - RESTful APIs for chat and text-to-speech
  - Metrics collection and summary endpoints
  - Integration-ready with OpenAI services
- **React + Vite Frontend**
  - Rapid development environment
  - Pre-configured ESLint for code quality
- **Modular Codebase**
  - Clear separation of backend and frontend
  - Easily extendable and maintainable
- **Environment-Based Configuration**
  - Utilizes `.env` for sensitive keys and configs

---

## ⚡ Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/sts.git
cd sts
```

### 2. Backend Setup

```bash
cd backend
npm install
# Copy and configure your environment variables
cp .env.example .env
# Edit .env to add your OpenAI API key and other configs
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

---

## ▶️ Usage

### 1. Start the Backend Server

```bash
cd backend
npm start
```

By default, the backend runs on `http://localhost:3000`.

### 2. Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend will typically run on `http://localhost:5173`.

### 3. Access the Application

Open your browser and navigate to the frontend URL. Interact with the app and view backend API endpoints or metrics as needed.

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork this repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

Please follow the [Contributor Covenant](https://www.contributor-covenant.org/) code of conduct.

---

## 📄 License

This project is licensed under the **ISC License**.  
See the [LICENSE](LICENSE) file for details.

---

> Made with ❤️ by the sts contributors.

---

## 📁 Project Structure

```
sts/
├── backend/
│   ├── metrics_data.json
│   ├── openaiService.js
│   ├── package.json
│   ├── package-lock.json
│   ├── routes/
│   │   ├── apiRoutes.js
│   │   └── metricsRoutes.js
│   ├── server.js
│   └── utils/
│       └── metricsStore.js
├── frontend/
│   ├── README.md
│   └── ...
└── ...
```

---

## 🗂️ Related

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)

---

Feel free to [open an issue](https://github.com/your-username/sts/issues) for questions or suggestions!

## License
This project is licensed under the **Apache-2.0** License.

---
🔗 GitHub Repo: https://github.com/BHARATHL-46/sts
