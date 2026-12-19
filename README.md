\# 🛡️ API Sentinel



\### API Monitoring \& Incident Management Platform



API Sentinel is an industry-oriented Java full-stack

application designed to monitor API health, track response

times, detect failures and manage incidents automatically.



The application is built using Spring Boot microservices,

React, MySQL and Spring Cloud.



\---



\## 📌 Problem Statement



Modern applications depend on multiple APIs to deliver

services. API failures, unexpected responses and slow

response times can affect application reliability.



API Sentinel provides a centralized platform for

registering APIs, monitoring their health, recording

performance metrics and tracking failure incidents.



\---



\## 🚀 Features



\### API Registry



\- Register API endpoints.

\- View, update and delete API configurations.

\- Configure expected HTTP status codes.

\- Configure monitoring intervals and request timeouts.

\- Enable or disable monitoring.

\- Search registered APIs.



\### API Monitoring



\- Manual API health checks.

\- Automatic scheduled monitoring.

\- UP and DOWN status detection.

\- HTTP status code validation.

\- Response time measurement.

\- Monitoring history.

\- Failure message tracking.



\### Incident Management



\- Automatic incident creation when an API fails.

\- Automatic incident resolution when an API recovers.

\- Prevention of repeated open incidents during

&#x20; sequential failure checks.

\- Open and resolved incident history.

\- Incident duration tracking.

\- Average recovery time calculation.

\- Incident status filtering.



\### Dashboard



\- Total registered API count.

\- Healthy and down API counts.

\- Average latest response time.

\- Open and resolved incident counts.

\- API health distribution chart.

\- Response time graph.

\- Recent incident records.

\- Automatic dashboard refresh.



\---



\## 🛠️ Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React.js, HTML, CSS, JavaScript |

| UI Styling | Tailwind CSS |

| Routing | React Router |

| Data Visualization | Recharts |

| Icons | Lucide React |

| HTTP Client | Axios |

| Backend | Java, Spring Boot |

| Persistence | Spring Data JPA, Hibernate |

| Database | MySQL |

| Architecture | Microservices |

| Service Discovery | Netflix Eureka |

| API Gateway | Spring Cloud Gateway |

| Build Tools | Maven, Vite, npm |

| API Testing | Postman |

| Version Control | Git, GitHub |

| Development Tools | Eclipse, VS Code, MySQL Workbench |



\---



\## 🏗️ System Architecture



```mermaid

flowchart TD



&#x20;   A\["React Frontend<br/>Port 5173"]

&#x20;   B\["API Gateway<br/>Port 8083"]

&#x20;   C\["API Registry Service<br/>Port 8080"]

&#x20;   D\["Monitoring Service<br/>Port 8081"]

&#x20;   E\["Incident Service<br/>Port 8082"]

&#x20;   F\["Eureka Discovery Server<br/>Port 8761"]



&#x20;   G\[("Registry Database")]

&#x20;   H\[("Monitoring Database")]

&#x20;   I\[("Incident Database")]



&#x20;   J\["Configured API Endpoint"]



&#x20;   A --> B



&#x20;   B --> C

&#x20;   B --> D

&#x20;   B --> E



&#x20;   C --> G

&#x20;   D --> H

&#x20;   E --> I



&#x20;   D -->|Fetch API Configurations| C

&#x20;   D -->|Health Check| J

&#x20;   D -->|Monitoring Events| E



&#x20;   C -.-> F

&#x20;   D -.-> F

&#x20;   E -.-> F

&#x20;   B -.->|Service Discovery| F

```



The Gateway uses service discovery for routing.

Monitoring-to-service communication currently uses

configured local service URLs.



\---



\## 🧩 Microservices



| Service | Port | Responsibility |

|---|---:|---|

| API Registry Service | 8080 | API registration and configuration management |

| Monitoring Service | 8081 | Manual and scheduled health checks |

| Incident Service | 8082 | Incident creation and resolution |

| API Gateway | 8083 | Central request routing |

| Eureka Discovery Server | 8761 | Service registration and discovery |

| React Frontend | 5173 | User interface and dashboard |



\---



\## 🗄️ Database Architecture



The application uses three logical MySQL databases.



| Database | Purpose |

|---|---|

| api\_registry\_db | Registered API configurations |

| api\_monitoring\_db | Monitoring results and history |

| api\_incident\_db | Incident lifecycle information |



The databases are hosted on a local MySQL server.

Each business microservice manages its own schema.



\---



\## 🔗 REST API Endpoints



\### API Registry Service



| Method | Endpoint | Description |

|---|---|---|

| GET | /api/endpoints | Retrieve all registered APIs |

| GET | /api/endpoints/{id} | Retrieve a specific API |

| POST | /api/endpoints | Register an API |

| PUT | /api/endpoints/{id} | Update API configuration |

| DELETE | /api/endpoints/{id} | Delete a registered API |



\### Monitoring Service



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/monitoring/check/{apiId} | Execute a manual check |

| GET | /api/monitoring/history/{apiId} | Retrieve API monitoring history |

| GET | /api/monitoring/results | Retrieve monitoring results |



\### Incident Service



| Method | Endpoint | Description |

|---|---|---|

| GET | /api/incidents | Retrieve all incidents |

| GET | /api/incidents/open | Retrieve open incidents |

| GET | /api/incidents/resolved | Retrieve resolved incidents |

| GET | /api/incidents/api/{apiId} | Retrieve incidents for an API |

| POST | /api/incidents/events | Internal monitoring event processing |



Frontend requests use the API Gateway at:



http://localhost:8083



Incident event processing is performed internally

by the Monitoring Service.



\---



\## 🔄 Application Workflow



1\. A user registers an API through the React frontend.

2\. The request reaches the API Gateway.

3\. The Registry Service validates and stores the

&#x20;  API configuration in MySQL.

4\. The Monitoring Service retrieves eligible endpoints.

5\. A manual or scheduled health check is executed.

6\. The actual HTTP response is compared with the

&#x20;  configured expected response.

7\. Monitoring results and response times are stored.

8\. A failed check generates an incident event.

9\. The Incident Service creates or maintains an

&#x20;  open incident.

10\. A successful recovery check resolves the incident.

11\. The frontend displays the updated metrics and history.



\---



\## 📊 Incident Lifecycle



```mermaid

flowchart TD



&#x20;   A\["Execute API Health Check"]

&#x20;   B{"Expected Response Received?"}

&#x20;   C\["Mark API UP"]

&#x20;   D\["Mark API DOWN"]

&#x20;   E{"Open Incident Exists?"}

&#x20;   F\["Create OPEN Incident"]

&#x20;   G\["Maintain Existing Incident"]

&#x20;   H{"Open Incident Exists?"}

&#x20;   I\["Resolve Incident"]

&#x20;   J\["Continue Monitoring"]



&#x20;   A --> B



&#x20;   B -->|Yes| C

&#x20;   B -->|No| D



&#x20;   D --> E



&#x20;   E -->|No| F

&#x20;   E -->|Yes| G



&#x20;   C --> H



&#x20;   H -->|Yes| I

&#x20;   H -->|No| J



&#x20;   F --> J

&#x20;   G --> J

&#x20;   I --> J

```



\---



\## 📸 Application Screenshots



\### 1. Dashboard



Displays API health metrics, response time graphs,

health distribution and recent incidents.



!\[Dashboard](screenshots/dashboard.png)



\### 2. API Registry



Register, update, search and manage API endpoints.



!\[API Registry](screenshots/registry.png)



\### 3. API Monitoring



Execute manual health checks and view current

API status and historical monitoring results.



!\[API Monitoring](screenshots/monitoring.png)



\### 4. Incident Management



View API failures, resolved incidents, durations

and average recovery time.



!\[Incident Management](screenshots/incidents.png)



\### 5. Eureka Service Discovery



Displays registered Spring Boot service instances.



!\[Eureka Dashboard](screenshots/eureka.png)



\---



\## 📂 Project Structure



```text

API-Sentinel/

├── api-registry-service/

├── monitoring-service/

├── incident-service/

├── discovery-server/

├── api-gateway/

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── hooks/

│   │   ├── layouts/

│   │   ├── pages/

│   │   └── services/

│   └── package.json

├── screenshots/

└── README.md

```



\---



\## ⚙️ Local Setup



\### Prerequisites



\- JDK 25

\- MySQL Server

\- Maven or Maven Wrapper

\- Node.js and npm

\- Eclipse or another Java IDE

\- VS Code



\### Clone Repository



```bash

git clone https://github.com/chaya-punnam/API-Sentinel.git

cd API-Sentinel

```



\### Database Configuration



Create the required MySQL schemas, tables and a

database user with appropriate permissions.



The services use Hibernate schema validation

(`ddl-auto=validate`). Existing database tables

must match the entity definitions before startup.



Configure the database username and URL in each

business service's `application.properties`.



Set the required database password using the

environment variable `DB\_PASSWORD`.



Database credentials must not be committed to GitHub.



\### Start Backend Services



Start MySQL and run the Spring Boot applications

in the following order:



1\. Discovery Server

2\. API Registry Service

3\. Monitoring Service

4\. Incident Service

5\. API Gateway



The services can be run through the IDE or the

Maven Wrapper from their respective directories.



On Windows:



```cmd

mvnw.cmd spring-boot:run

```



\### Start Frontend



```bash

cd frontend

npm install

npm run dev

```



Open:



http://localhost:5173



\### Frontend Build



```bash

npm run lint

npm run build

```



\---



\## 🧪 Testing



The application has been exercised using:



\- Postman REST API testing.

\- MySQL data verification.

\- Frontend CRUD testing.

\- Manual monitoring checks.

\- API UP and DOWN status validation.

\- Failure and recovery scenarios.

\- Incident lifecycle verification.

\- Eureka service registration checks.

\- Frontend build and lint checks.



\### Example Health Check



Controlled local target:



http://localhost:8080/api/health



A matching expected and actual HTTP status

produces an UP result.



A mismatched status produces a DOWN result.



After restoring the correct expected status,

a successful check resolves the corresponding

open incident.



\---



\## 📈 Future Enhancements



\- Authentication and role-based authorization.

\- Improved target URL security.

\- Email and webhook notifications.

\- Advanced API assertions.

\- Database migrations and automated integration tests.

\- Distributed scheduler coordination.

\- Resilient service communication.

\- Multi-instance load balancing tests.

\- Docker containerization.

\- Jenkins CI/CD pipeline.

\- Cloud deployment.



\---



\## 🎯 Learning Outcomes



This project demonstrates practical knowledge of:



\- Java full-stack development.

\- Microservices architecture.

\- REST API design.

\- Spring Boot and Spring Data JPA.

\- Database integration.

\- DTO validation and layered architecture.

\- Service discovery.

\- API Gateway routing.

\- Scheduled background tasks.

\- React state management and custom hooks.

\- Frontend-backend integration.

\- Data visualization.

\- API reliability and incident management.



\---



\## 📍 Project Status



Version 1 — Local full-stack MVP.



The application demonstrates API registration,

controlled health checks, scheduled monitoring,

incident management and dashboard visualization.



Production deployment and advanced security

are planned future improvements.



\---



\## 👩‍💻 Developer



\*\*Chaya Punnam\*\*



Java Full Stack Developer | Computer Science Student



GitHub: https://github.com/chaya-punnam

