# Portfel+: Cloud-Native Personal Finance App

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Auth.js%20%28SSO%29-7C3AED" alt="Auth.js (SSO)">
  <img src="https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Django-092E20?logo=django&logoColor=white" alt="Django">
  <img src="https://img.shields.io/badge/Django%20REST%20Framework-A30000?logo=django&logoColor=white" alt="Django REST Framework">
  <img src="https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white" alt="JWT">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/GitHub%20Actions-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions">
  <img src="https://img.shields.io/badge/Google%20Cloud-4285F4?logo=googlecloud&logoColor=white" alt="Google Cloud">
  <img src="https://img.shields.io/badge/Cloud%20Run-4285F4?logo=googlecloud&logoColor=white" alt="Cloud Run">
  <img src="https://img.shields.io/badge/Cloud%20SQL-4285F4?logo=googlecloud&logoColor=white" alt="Cloud SQL">
</p>

**Course project:** Cloud tech and softwares · **Authors:** Piotr Greń, Adam Zygmunt

---

## Abstract

**Portfel+** (WalletPlus) is a modern, cloud-native web application designed to simplify daily personal finance management. The system empowers users to intuitively add, categorize, and monitor their income and expenses. 

To ensure maximum security and user convenience, Portfel+ features an integrated, passwordless Single Sign-On (SSO) authentication system utilizing popular identity providers (Google, Microsoft, GitHub), alongside a robust stateful JWT implementation for backend synchronization. The architecture is strictly decoupled, separating a reactive frontend client from a high-performance backend API. The application was deployed on Google Cloud: the frontend and the backend ran as containers on Cloud Run, with a managed PostgreSQL database in Cloud SQL.

## Tech Stack

The project utilizes a modern technology stack separated into distinct layers:

* **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Auth.js (NextAuth) for SSO, Axios.
* **Backend**: Python 3.12, Django, Django REST Framework (DRF), SimpleJWT.
* **Database**: PostgreSQL.
* **Infrastructure**: Docker, Docker Compose, GitHub Actions (CI/CD), Google Cloud (Artifact Registry, Cloud Run, Cloud SQL for PostgreSQL).

## Project Structure

This repository is structured as a **monorepo**, housing both the frontend and backend applications, along with shared infrastructure configurations.

```bash
PortfelPlus/
    ├── .github/
    │   └── workflows/          # Automated CI/CD pipelines (Lint, Test, Build)
    ├── apps/
    │   ├── frontend/           # Next.js frontend application
    │   │   ├── src/            # Client source code
    │   │   ├── Dockerfile 
    │   │   ├── README.md       # Frontend-specific documentation
    │   │   └── package.json
    │   └── backend/            # Django REST Framework API
    │       ├── src/            # API source code & settings
    │       ├── Dockerfile 
    │       ├── README.md       # Backend-specific documentation
    │       └── requirements.txt
    ├── docs/                   # Project documentation
    │   ├── frontend/
    │   └── backend/
    ├── .gitignore              # Global git ignore rules
    ├── docker-compose.yml      # Local development container orchestration
    └── README.md               # You are here
```

## Developer Guide & Workflow
From a developer's perspective, the project is designed to be easily testable and containerized. Two GitHub Actions workflows run on every push and pull request that changes their app directory:
 - **Backend**: Ruff (linting) and Mypy (type checking).
 - **Frontend**: ESLint (linting) and Jest (tests).

When these checks pass, each workflow builds the app's Docker image. On pushes to `main`, the image is pushed to Google Artifact Registry (`europe-central2`).

### Running the Entire Project Locally (Docker Compose)
The easiest way to spin up the entire application (Database + API + Web App) is by using Docker Compose. Make sure you have Docker installed and running.
1. Navigate to the root directory of the project.
2. Build and start the containers:
    ```bash
    docker compose up --build
    ```
3. The services will be available at:
    - **Frontend**: `http://localhost:3000`
    - **Backend**: `http://localhost:8000`
    - **PostgreSQL Databse**: `localhost:5432`

### Running Apps Individually
If you prefer to run the services locally without Docker (e.g., for faster debugging or adding specific packages), refer to the individual documentation files located in each app's directory:
 - 👉 [Frontend setup instructions](./apps/frontend/README.md)
 - 👉 [Backend setup instructions](./apps/backend/README.md)

### Cloud Deployment (Google Cloud)
The application was deployed on Google Cloud Platform:
 - **Container images**: built by GitHub Actions and stored in Artifact Registry (`europe-central2`).
 - **Frontend and backend**: two separate Cloud Run services running those images.
 - **Database**: Cloud SQL for PostgreSQL.
