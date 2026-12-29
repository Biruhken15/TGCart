# YegnaCart – E-commerce SaaS Platform

YegnaCart is a multi-tenant e-commerce SaaS platform that enables individuals and businesses to create online stores, manage products and inventory, accept real-time payments, and manage deliveries through a centralized platform.


## 🛠️ Tech Stack

**Frontend**
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Axios
- Lucide React

**Backend**
- Python FastAPI
- Uvicorn
- SQLAlchemy
- PostgreSQL
- Alembic
- Pydantic Settings
- Python-JOSE & Bcrypt
- Aiogram (Telegram Bot)

**Integrations**
- Cloudinary – Media Management
- Payment Gateway – Online Payments
- SMS Gateway – Notifications and OTP
- Telegram Bot API – Product Publishing

## 🏗️ Architecture

Multi-Tenant SaaS Architecture with a Next.js frontend, FastAPI backend, PostgreSQL database, and modular service-based components.

## Getting Started

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

**Backend**
```bash
cd backend
python -m venv venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Configure the required environment variables for PostgreSQL, authentication, Cloudinary, payment, SMS, and Telegram integrations.

##  Project Goal

To simplify online business creation and management by providing an integrated platform for storefront creation, product management, payments, delivery, and digital commerce.

---

**YegnaCart – Create Your Store. Manage Your Business. Sell Everywhere.**

