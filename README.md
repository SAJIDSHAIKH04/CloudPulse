# CloudPulse – Cloud Infrastructure Monitoring Platform

**A full-stack website monitoring and incident management platform built with FastAPI, React, MySQL, and AWS.**

CloudPulse is a cloud-oriented monitoring application that helps users track website availability, measure HTTP response times, identify service failures, and manage incidents through a centralized dashboard.

The platform combines a Python-based backend, a React frontend, and a MySQL database hosted on Amazon RDS. It also implements security controls to protect monitoring requests against Server-Side Request Forgery (SSRF).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Backend Modules](#backend-modules)
- [Database Design](#database-design)
- [Security Implementation](#security-implementation)
- [Installation and Setup](#installation-and-setup)
- [Testing](#testing)
- [Future Enhancements](#future-enhancements)
- [Project Status](#project-status)
- [Author](#author)

---

## Project Overview

CloudPulse provides a centralized interface for monitoring multiple website endpoints.

Users can configure monitoring targets, execute availability checks, view HTTP response information, and track incidents when monitored services become unavailable.

The backend processes monitoring requests, stores results in MySQL, and manages the incident lifecycle. The React dashboard presents monitoring statistics and incident information.

## Key Features

- **Website Availability Monitoring:** Checks whether configured websites are reachable.
- **HTTP Status Tracking:** Records HTTP response status codes.
- **Response Time Measurement:** Measures the time taken by monitored endpoints to respond.
- **Automated Monitoring:** Performs recurring checks using a scheduler.
- **Incident Detection:** Identifies monitoring failures and creates incident records.
- **Incident Management:** Tracks open and resolved incidents.
- **Severity Classification:** Categorizes incidents based on severity.
- **Monitoring Target Management:** Supports adding, updating, and deleting monitoring targets.
- **Dashboard Analytics:** Displays monitoring statistics and incident information.
- **SSRF Protection:** Blocks private and reserved IP addresses and validates redirect destinations.
- **Cloud Database Integration:** Uses MySQL hosted on Amazon RDS.

---

## System Architecture

CloudPulse follows a layered architecture consisting of the presentation layer, application layer, and database layer.

### Architecture Diagram

```mermaid
flowchart TB
    USER["User"] --> FRONTEND["React Dashboard"]
    FRONTEND --> API["FastAPI REST API"]

    subgraph BACKEND["Backend Application"]
        API --> ROUTES["API Routes"]
        ROUTES --> TARGETS["Target Management"]
        ROUTES --> MONITOR["Monitoring Service"]
        ROUTES --> INCIDENTS["Incident Management"]
        MONITOR --> SCHEDULER["Monitoring Scheduler"]
        MONITOR --> SECURITY["URL Validation and SSRF Protection"]
        TARGETS --> ORM["SQLAlchemy ORM"]
        MONITOR --> ORM
        INCIDENTS --> ORM
    end

    ORM --> MYSQL[("MySQL Database")]
    MYSQL --> RDS["Amazon RDS"]
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React Dashboard | Provides the user interface for monitoring websites and viewing incidents. |
| FastAPI | Handles HTTP requests and exposes REST API endpoints. |
| API Routes | Processes incoming requests and connects them to application services. |
| Monitoring Service | Checks website availability and measures response times. |
| Monitoring Scheduler | Executes recurring monitoring operations. |
| Incident Management | Creates, updates, and resolves incidents. |
| SQLAlchemy | Handles database operations through ORM models. |
| MySQL | Stores monitoring targets, results, and incident records. |
| Amazon RDS | Hosts the MySQL database in AWS. |

## Application Workflow

1. The user configures a website to monitor through the React dashboard.
2. The frontend sends a request to the FastAPI backend.
3. The backend validates the monitoring target and checks for unsafe destinations.
4. The monitoring service sends an HTTP request to the configured website.
5. The application records the HTTP status code, response time, and monitoring result.
6. The result is stored in MySQL through SQLAlchemy.
7. Failed monitoring checks can trigger incident creation or updates.
8. When the monitored service recovers, the incident can be marked as resolved.
9. The dashboard retrieves and displays monitoring information.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, JavaScript, SQL |
| Backend Framework | FastAPI |
| Frontend Framework | React.js |
| Frontend Tooling | Vite |
| Database | MySQL |
| ORM | SQLAlchemy |
| Cloud Database | Amazon RDS |
| HTTP Client | HTTPX |
| Cloud Infrastructure | AWS EC2, VPC, Security Groups |
| Version Control | Git, GitHub |
| Development Environment | Visual Studio Code |

---

## Project Structure

```text
CloudPulse/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── incident.py
│   │   │   ├── monitor.py
│   │   │   └── target.py
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── incidents.py
│   │   │   ├── monitoring.py
│   │   │   ├── scheduler.py
│   │   │   └── targets.py
│   │   ├── utils/
│   │   ├── database.py
│   │   └── main.py
│   ├── .env.example
│   ├── .gitignore
│   ├── requirements.txt
│   ├── create_tables.py
│   └── test_*.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## Backend Modules

| Module | Responsibility |
|---|---|
| Models | Defines database entities and relationships. |
| Routes | Handles API endpoints and incoming requests. |
| Schemas | Defines request and response data structures. |
| Services | Implements monitoring, target, and incident logic. |
| Scheduler | Executes recurring monitoring operations. |
| Database | Configures SQLAlchemy and database connectivity. |
| Utils | Contains shared utility functionality. |

## Database Design

CloudPulse uses MySQL to store monitoring information and incident records. The database is hosted on Amazon RDS.

### Main Database Tables

| Table | Description |
|---|---|
| `monitor_targets` | Stores configured website monitoring targets and settings. |
| `monitoring_results` | Stores monitoring checks, HTTP status codes, and response information. |
| `incidents` | Stores detected incidents, severity, occurrence information, and resolution status. |

### Database Workflow

```mermaid
flowchart TD
    TARGETS["Monitoring Targets"] --> MONITOR["Monitoring Service"]
    MONITOR --> RESULTS["Monitoring Results"]
    MONITOR --> DETECTION["Incident Detection"]
    DETECTION --> INCIDENTS["Incident Records"]
    TARGETS --> MYSQL[("MySQL on Amazon RDS")]
    RESULTS --> MYSQL
    INCIDENTS --> MYSQL
```

### Database Integration

SQLAlchemy is used as the Object Relational Mapper (ORM) to communicate with MySQL.

The database connection is configured through environment variables, keeping credentials separate from the application source code.

---

## Security Implementation

Security is important because users can submit external URLs for monitoring.

CloudPulse implements protections against Server-Side Request Forgery (SSRF), which can otherwise allow an attacker to abuse a server to access internal network resources.

### Implemented Security Measures

- **URL Validation:** Validates monitoring URLs before making HTTP requests.
- **Private IP Protection:** Blocks requests to private and reserved IP addresses.
- **Hostname Resolution Checks:** Validates resolved IP addresses before connecting.
- **Redirect Validation:** Checks redirect destinations to prevent unsafe redirects.
- **Environment-Based Configuration:** Stores database credentials in environment variables.
- **Credential Protection:** Excludes local environment files from Git tracking.

These measures help reduce the risk of unauthorized access to internal network resources through the monitoring service.

---

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- MySQL database or Amazon RDS MySQL instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SAJIDSHAIKH04/CloudPulse.git
cd CloudPulse
```

### 2. Backend Setup

Run these commands from the repository root:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory using `.env.example` as a template.

```env
DB_HOST=your_database_endpoint
DB_PORT=3306
DB_NAME=your_database_name
DB_USER=your_database_username
DB_PASSWORD=your_database_password
```

**Important:** Never upload actual database credentials, AWS access keys, or other sensitive information to GitHub.

### 4. Initialize Database Tables

From the backend directory, run:

```powershell
python create_tables.py
```

Ensure your MySQL database is available and the configured credentials are correct.

### 5. Start the Backend Server

Run this command from the backend directory:

```powershell
uvicorn app.main:app --reload
```

The backend will be available at `http://127.0.0.1:8000`.

FastAPI interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### 6. Frontend Setup

Open another terminal and run:

```powershell
cd C:\Users\ADMIN\CloudPulse\frontend
npm install
npm run dev
```

Open the local development URL displayed in the terminal.

---

## Testing

CloudPulse includes backend tests for important application functionality and security behavior.

The test files cover:

- Database connectivity.
- Incident creation and resolution.
- Scheduler-based incident resolution.
- SSRF security validation.
- Redirect security validation.

Run the relevant test scripts from the backend directory using Python.

---

## Future Enhancements

The following improvements are planned for future versions:

- User authentication and authorization.
- Email notifications and incident alerts.
- Real-time monitoring updates.
- Historical response-time analytics.
- Advanced monitoring visualizations.
- Docker containerization.
- Jenkins-based CI/CD automation.
- Expanded cloud infrastructure monitoring.

---

## Project Status

**Active Development**

CloudPulse is a portfolio project focused on backend engineering, cloud infrastructure, database integration, API development, application security, and full-stack development.

---

## Author

**Sajid Shaikh**

Computer Engineering Student | Aspiring Cloud / Backend Engineer

[GitHub Profile](https://github.com/SAJIDSHAIKH04)

---

*Built as a hands-on project to explore cloud infrastructure monitoring, backend development, and secure full-stack application design.*
