# 🛡️ API Sentinel

**API Monitoring \& Incident Management Platform**

API Sentinel is an industry-oriented Java full-stack application for registering API endpoints, checking their health, measuring response times, and managing failure incidents. It uses Spring Boot microservices, React, MySQL and Spring Cloud.

> \*\*Project status:\*\* Version 1 — local full-stack MVP. The current monitoring demo uses a controlled local health endpoint.

## Problem Statement

Modern applications depend on multiple APIs. Unexpected responses, slow requests and service failures can affect reliability. API Sentinel provides a centralized interface for monitoring and tracking these problems.

## Features

|Module|Features|
|-|-|
|API Registry|Register, view, update, delete and search endpoints; configure expected status, timeout, monitoring interval and enabled state.|
|Monitoring|Manual and scheduled health checks, expected status validation, UP/DOWN results, response times and monitoring history.|
|Incident Management|Automatic incident opening and resolution, sequential duplicate prevention, incident duration, search, filters and average recovery time.|
|Dashboard|API health statistics, response time graph, health distribution chart, recent incidents and automatic refresh.|

## Technology Stack

|Layer|Technologies|
|-|-|
|Frontend|React, JavaScript, HTML, CSS, Tailwind CSS|
|Frontend libraries|Axios, React Router, Recharts, Lucide React|
|Backend|Java, Spring Boot, REST APIs|
|Persistence|Spring Data JPA, Hibernate, MySQL Connector/J|
|Database|MySQL|
|Microservices|Spring Cloud Gateway, Netflix Eureka|
|Build tools|Maven, Vite, npm|
|Development and testing|Eclipse, VS Code, MySQL Workbench, Postman|
|Version control|Git and GitHub|

## System Architecture

```mermaid
flowchart TD
    UI\["React Frontend :5173"] --> GW\["API Gateway :8083"]
    GW --> REG\["Registry Service :8080"]
    GW --> MON\["Monitoring Service :8081"]
    GW --> INC\["Incident Service :8082"]
    REG --> RDB\[("api\_registry\_db")]
    MON --> MDB\[("api\_monitoring\_db")]
    INC --> IDB\[("api\_incident\_db")]
    MON -->|Fetch API configurations| REG
    MON -->|Health check| TARGET\["Configured local API"]
    MON -->|Monitoring event| INC
    REG -.->|Register| EUR\["Eureka Discovery Server :8761"]
    MON -.->|Register| EUR
    INC -.->|Register| EUR
    GW -.->|Discovery| EUR
```

The Gateway resolves services using Eureka. Monitoring-to-service calls currently use configured local URLs. Each business service owns a separate logical MySQL schema.

|Application|Port|Responsibility|
|-|-:|-|
|API Registry Service|8080|API configuration and CRUD|
|Monitoring Service|8081|Health checks and result history|
|Incident Service|8082|Failure lifecycle|
|API Gateway|8083|Central routing|
|Discovery Server|8761|Service registration and discovery|
|React Frontend|5173|Dashboard and user interface|

## REST API Endpoints

Frontend requests go through the gateway at `http://localhost:8083`.

### Registry

|Method|Endpoint|Description|
|-|-|-|
|GET|`/api/endpoints`|List registered APIs|
|GET|`/api/endpoints/{id}`|Retrieve API|
|POST|`/api/endpoints`|Register API|
|PUT|`/api/endpoints/{id}`|Update API|
|DELETE|`/api/endpoints/{id}`|Delete API|

### Monitoring

|Method|Endpoint|Description|
|-|-|-|
|POST|`/api/monitoring/check/{apiId}`|Manual check|
|GET|`/api/monitoring/history/{apiId}`|API history|
|GET|`/api/monitoring/results`|All monitoring results|

### Incidents

|Method|Endpoint|Description|
|-|-|-|
|GET|`/api/incidents`|All incidents|
|GET|`/api/incidents/open`|Open incidents|
|GET|`/api/incidents/resolved`|Resolved incidents|
|GET|`/api/incidents/api/{apiId}`|Incidents for one API|
|POST|`/api/incidents/events`|Internal event processing|

The incident event endpoint is used by the Monitoring Service, not exposed as a frontend write operation.

## Incident Lifecycle

```mermaid
flowchart TD
    CHECK\["Execute health check"] --> HEALTHY{"Expected status matches?"}
    HEALTHY -->|Yes| UP\["Mark UP"]
    HEALTHY -->|No or request failure| DOWN\["Mark DOWN"]
    UP --> OPEN1{"Open incident exists?"}
    OPEN1 -->|Yes| RESOLVE\["Resolve incident"]
    OPEN1 -->|No| NEXT\["Continue monitoring"]
    DOWN --> OPEN2{"Open incident exists?"}
    OPEN2 -->|No| CREATE\["Create OPEN incident"]
    OPEN2 -->|Yes| KEEP\["Keep existing incident"]
    RESOLVE --> NEXT
    CREATE --> NEXT
    KEEP --> NEXT
```

## Application Screenshots

### Dashboard

!\[Dashboard](screenshots/dashboard.png)

### API Registry

!\[API Registry](screenshots/registry.png)

### API Monitoring

!\[API Monitoring](screenshots/monitoring.png)

### Incident Management

!\[Incident Management](screenshots/incidents.png)

### Eureka Service Discovery

!\[Eureka Service Discovery](screenshots/eureka.png)

## Project Structure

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

## Local Setup

### Prerequisites

* JDK 25
* MySQL Server
* Maven or Maven Wrapper
* Node.js (the frontend was developed with Node.js 22.17.0) and npm
* Eclipse or another Java IDE; VS Code for frontend work

### Clone

```bash
git clone https://github.com/chaya-punnam/API-Sentinel.git
cd API-Sentinel
```

### Database configuration

Create `api\_registry\_db`, `api\_monitoring\_db` and `api\_incident\_db` in MySQL with their required tables and an appropriately authorized database user. Configure the datasource URLs and username for the three business services, and provide the password via the `DB\_PASSWORD` environment variable. Never commit database credentials.

The services use `spring.jpa.hibernate.ddl-auto=validate`: the tables must already match the entities. Fresh-install database scripts are a remaining improvement if not present in the repository.

### Start backend

Run MySQL, then the Discovery Server, Registry Service, Monitoring Service, Incident Service and API Gateway. Services can be started individually through Eclipse or their Maven Wrapper on Windows:

```cmd
mvnw.cmd spring-boot:run
```

Set `DB\_PASSWORD` in each database-backed service's run environment. For the local frontend, the Gateway allows the origin `http://localhost:5173`.

### Start frontend

```bash
cd frontend
npm install
npm run dev
```

Open [Frontend](http://localhost:5173/) and [Eureka](http://localhost:8761/).

### Build and lint

```bash
npm run lint
npm run build
```

## Validation and Demo

1. Register the controlled local endpoint `http://localhost:8080/api/health` with expected status 200.
2. Execute a check and verify UP, status code and response time.
3. Change the expected status to 404 and execute another check. The actual response of 200 is a mismatch; verify DOWN and an OPEN incident.
4. Restore expected status 200 and check again. Verify UP and incident resolution.
5. Review monitoring history, dashboard charts and scheduled updates.

The project was exercised using Postman, the React interface, MySQL verification, Eureka service registration and frontend build/lint commands.

## Future Enhancements

* Authentication, authorization and target URL security.
* Advanced response assertions and notification channels.
* Database migrations and automated integration tests.
* Distributed scheduling, durable incident event delivery and multi-instance load-balancing tests.
* Docker, Jenkins CI/CD and cloud deployment.

## Developer

**Chaya Punnam** — Computer Science Student

[GitHub Profile](https://github.com/chaya-punnam)

