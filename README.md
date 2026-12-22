CloudPulse is a full-stack cloud infrastructure monitoring platform built to monitor website availability, measure response times, track incidents, and visualize monitoring data through an interactive dashboard.



The platform uses a Python backend, React frontend, and MySQL database hosted on Amazon RDS. It also implements security measures to protect monitoring requests against Server-Side Request Forgery (SSRF).

CloudPulse helps users monitor websites and track their availability through a centralized dashboard.



It periodically checks configured monitoring targets, records their performance, identifies failures, and manages incidents throughout their lifecycle.

\- Website Monitoring: Monitor configured URLs and check their availability.

\- Response Time Tracking: Measure and store HTTP response times.

\- Incident Management: Automatically identify failures and maintain incident records.

\- Incident Lifecycle: Track open and resolved incidents.

\- Severity Tracking: Categorize incidents based on severity.

\- Monitoring Dashboard: View monitoring statistics and incident information.

\- Target Management: Add, update, and remove monitoring targets.

\- Automated Monitoring: Schedule recurring monitoring checks.

\- SSRF Protection: Block requests to private or reserved IP addresses and validate redirects.

\- Database Integration: Store monitoring results, targets, and incidents using MySQL.

Category	Technologies

Programming Language	Python, JavaScript

Backend	FastAPI

Frontend	React.js, Vite

Database	MySQL

ORM	SQLAlchemy

Cloud Database	Amazon RDS

HTTP Client	HTTPX

Cloud Infrastructure	AWS EC2, VPC, Security Groups

Development Tools	Git, GitHub, VS Code

CloudPulse follows a full-stack architecture in which the frontend communicates with the backend through REST APIs.

```

&#x20;            USER

&#x20;              |

&#x20;              v

&#x20;      React Dashboard

&#x20;              |

&#x20;              v

&#x20;         REST APIs

&#x20;              |

&#x20;              v

&#x20;      FastAPI Backend

&#x20;              |

&#x20;       +------+------+

&#x20;       |             |

&#x20;       v             v

&#x20;  Monitoring     Incident

&#x20;    Service      Management

&#x20;       |             |

&#x20;       +------+------+

&#x20;              |

&#x20;              v

&#x20;       SQLAlchemy ORM

&#x20;              |

&#x20;              v

&#x20;         MySQL Database

&#x20;              |

&#x20;              v

&#x20;         Amazon RDS

```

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

├── package.json

├── package-lock.json

└── README.md

```

Follow these instructions to run CloudPulse locally.

Install the following:

\- Python 3.10 or later

\- Node.js and npm

\- MySQL database or Amazon RDS MySQL instance

\- Git

```

git clone https://github.com/YOUR\_USERNAME/CloudPulse.git



cd CloudPulse

```

Navigate to the backend directory:

```

cd backend

```

Create a Python virtual environment:

```

python -m venv venv

```

Activate it:

```

venv\\Scripts\\activate

```

Install dependencies:

```

pip install -r requirements.txt

```

Create a .env file inside the backend directory using .env.example as a reference.



Configure the following variables:

```

DB\_HOST=your-database-endpoint

DB\_PORT=3306

DB\_NAME=your-database-name

DB\_USER=your-database-username

DB\_PASSWORD=your-database-password

```

CloudPulse uses MySQL with SQLAlchemy for database operations. Amazon RDS can host the database.



Security Note: Never upload your actual .env file, database passwords, or AWS credentials to GitHub.

From the backend directory, run:

```

python create\_tables.py

```

Run:

```

uvicorn app.main:app --reload

```

The API will be available at:



http://127.0.0.1:8000



FastAPI interactive API documentation:



http://127.0.0.1:8000/docs

Open another terminal and navigate to the frontend directory:

```

cd CloudPulse/frontend

```

Install dependencies:

```

npm install

```

Start the React development server:

```

npm run dev

```

Open the local URL displayed by Vite in your terminal.

Security is an important part of CloudPulse.



The backend includes SSRF protection to reduce the risk of attackers using the monitoring service to access internal resources.



Implemented safeguards include:

\- Validation of monitoring URLs.

\- Blocking private and reserved IP addresses.

\- Hostname resolution checks.

\- Validation of redirect destinations.

\- Protection against redirects to private network addresses.

\- Environment-based database configuration.

CloudPulse uses MySQL to maintain application data.



The main database entities include:

Table	Purpose

monitor\_targets	Stores configured monitoring URLs and settings

monitoring\_results	Stores monitoring checks and response information

incidents	Stores detected incidents and their resolution status

SQLAlchemy is used to manage database interactions between the FastAPI application and MySQL.

This project demonstrates practical experience with:

\- Building REST APIs using FastAPI.

\- Developing frontend applications using React.

\- Integrating Python applications with MySQL.

\- Connecting applications to Amazon RDS.

\- Working with AWS cloud infrastructure.

\- Implementing scheduled background monitoring.

\- Managing incidents and monitoring data.

\- Applying SSRF security protections.

\- Using Git and GitHub for version control.

\- User authentication and role-based access control.

\- Real-time monitoring updates.

\- Email and notification alerts.

\- Advanced monitoring analytics.

\- Historical performance charts.

\- Docker-based deployment.

\- Automated CI/CD using Jenkins.

\- Infrastructure monitoring and cloud cost analysis.

Status: Active Development



CloudPulse is a personal portfolio project focused on backend engineering, cloud infrastructure, database integration, and full-stack development.

Sajid Shaikh



Computer Engineering Student | Aspiring Cloud / Backend Engineer



GitHub: https://github.com/SAJIDSHAIKH04

