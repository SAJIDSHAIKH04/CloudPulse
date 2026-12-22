A full-stack website monitoring and incident management platform built with FastAPI, React, MySQL, and AWS.



CloudPulse is a cloud-oriented monitoring application that helps users track website availability, measure HTTP response times, identify service failures, and manage incidents through a centralized dashboard.



The platform combines a Python-based backend, a React frontend, and a MySQL database hosted on Amazon RDS. It also implements security controls to prevent unsafe monitoring requests, including Server-Side Request Forgery (SSRF) protection.

CloudPulse provides a centralized interface for monitoring multiple website endpoints.



Users can configure monitoring targets, execute availability checks, view response information, and track incidents when monitored services become unavailable.

\- Website Availability Monitoring: Checks whether configured websites are reachable.

\- HTTP Status Tracking: Records HTTP response status codes.

\- Response Time Measurement: Measures the time taken by monitored endpoints to respond.

\- Automated Monitoring: Performs recurring checks through a scheduler.

\- Incident Detection: Identifies monitoring failures and creates incident records.

\- Incident Management: Tracks open and resolved incidents.

\- Severity Classification: Organizes incidents by severity.

\- Monitoring Target Management: Supports adding, updating, and deleting monitoring targets.

\- Dashboard Analytics: Displays monitoring statistics and incident information.

\- SSRF Protection: Blocks private and reserved IP addresses and validates redirect destinations.

\- Cloud Database Integration: Uses MySQL hosted on Amazon RDS.

The application follows a three-layer architecture consisting of the presentation layer, application layer, and database layer.

```

flowchart TB

&#x20;   U\["User"] --> FE\["React Dashboard"]



&#x20;   FE --> API\["FastAPI REST API"]



&#x20;   subgraph Backend\["Backend Application"]

&#x20;       API --> ROUTES\["API Routes"]

&#x20;       ROUTES --> MON\["Monitoring Service"]

&#x20;       ROUTES --> INC\["Incident Management"]

&#x20;       MON --> SCHED\["Monitoring Scheduler"]

&#x20;       MON --> SEC\["URL and SSRF Validation"]

&#x20;       INC --> ORM\["SQLAlchemy ORM"]

&#x20;       MON --> ORM

&#x20;   end



&#x20;   ORM --> DB\[("MySQL Database")]

&#x20;   DB --> RDS\["Amazon RDS"]



&#x20;   style FE fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

&#x20;   style API fill:#dcfce7,stroke:#16a34a,color:#14532d

&#x20;   style DB fill:#fef3c7,stroke:#d97706,color:#78350f

```

1\. A user configures a website to monitor through the React dashboard.

2\. The frontend sends requests to the FastAPI backend.

3\. The backend validates the monitoring target.

4\. The monitoring service checks the website and measures its response.

5\. Monitoring results are stored in MySQL through SQLAlchemy.

6\. Failed checks can trigger incident creation or updates.

7\. The dashboard retrieves monitoring information and displays the latest status.

Category	Technologies

Programming Languages	Python, JavaScript, SQL

Backend Framework	FastAPI

Frontend Framework	React.js

Frontend Tooling	Vite

Database	MySQL

ORM	SQLAlchemy

Cloud Database	Amazon RDS

HTTP Client	HTTPX

Cloud Infrastructure	AWS EC2, VPC, Security Groups

Version Control	Git, GitHub

```

CloudPulse/

│

├── backend/

│   ├── app/

│   │   ├── models/

│   │   ├── routes/

│   │   ├── schemas/

│   │   ├── services/

│   │   ├── utils/

│   │   ├── database.py

│   │   └── main.py

│   │

│   ├── .env.example

│   ├── requirements.txt

│   └── create\_tables.py

│

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── assets/

│   │   ├── components/

│   │   ├── pages/

│   │   └── services/

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

└── README.md

```

Module	Responsibility

Models	Defines database entities

Routes	Handles API endpoints

Schemas	Validates request and response data

Services	Implements monitoring and incident logic

Scheduler	Executes recurring monitoring checks

Database	Configures SQLAlchemy and database connections

CloudPulse uses MySQL to persist monitoring information.

Table	Description

monitor\_targets	Stores configured website monitoring targets

monitoring\_results	Stores monitoring check results and response information

incidents	Stores detected incidents, severity, and resolution information

```

flowchart LR

&#x20;   A\["Monitoring Targets"] --> B\["Monitoring Service"]

&#x20;   B --> C\["Monitoring Results"]

&#x20;   B --> D\["Incident Management"]

&#x20;   D --> E\["Incidents"]

&#x20;   C --> F\[("MySQL on Amazon RDS")]

&#x20;   E --> F

```

Security is an important part of the monitoring system because users can submit external URLs for monitoring.



CloudPulse implements protections against Server-Side Request Forgery (SSRF).

\- URL validation before monitoring requests.

\- Blocking private and reserved IP addresses.

\- Hostname resolution validation.

\- Redirect destination validation.

\- Blocking redirects to private network addresses.

\- Environment-based database configuration.

\- Separation of database credentials from application source code.

These measures reduce the risk of the monitoring service being abused to access internal network resources.

\- Python 3.10 or later

\- Node.js and npm

\- MySQL database or Amazon RDS MySQL instance

\- Git

```

git clone https://github.com/YOUR\_USERNAME/CloudPulse.git

cd CloudPulse

```

```

cd backend

python -m venv venv

.\\venv\\Scripts\\Activate.ps1

pip install -r requirements.txt

```

Create a .env file inside the backend directory using .env.example as a template.

```

DB\_HOST=your\_database\_endpoint

DB\_PORT=3306

DB\_NAME=your\_database\_name

DB\_USER=your\_database\_username

DB\_PASSWORD=your\_database\_password

```

Do not upload actual database credentials or AWS secrets to GitHub.

From the backend directory:

```

python create\_tables.py

```

```

uvicorn app.main:app --reload

```

Backend:



http://127.0.0.1:8000



Interactive API documentation:



http://127.0.0.1:8000/docs

Open another PowerShell terminal:

```

cd C:\\Users\\ADMIN\\CloudPulse\\frontend

npm install

npm run dev

```

Open the local development URL displayed by Vite.

The backend includes tests for important application behavior, including:

\- Database connectivity.

\- Incident creation and resolution.

\- Scheduler-based incident resolution.

\- SSRF protection.

\- Redirect security validation.

\- User authentication and authorization.

\- Email and notification alerts.

\- Real-time monitoring updates.

\- Historical response-time analytics.

\- Docker containerization.

\- Jenkins-based CI/CD automation.

\- Advanced monitoring visualizations.

Active Development



CloudPulse is a portfolio project demonstrating practical experience in backend engineering, cloud infrastructure, database integration, API development, and full-stack application development.

Sajid Shaikh



\[GitHub Profile](https://github.com/SAJIDSHAIKH04)

