
# 📚 Book Review Platform

A microservices-based application built with **Node.js, React, MongoDB**, and deployable on **Kubernetes**.  
The platform lets users **add books** and **write reviews**, demonstrating REST APIs, microservice communication, persistence, and scalability.

---

## 🏗 Architecture

- **MongoDB** → Database (persistent)
- **Books Service** → Manages books (Node.js + Express + MongoDB)
- **Reviews Service** → Manages reviews (Node.js + Express + MongoDB)
- **Frontend** → React app served by Nginx, proxies `/api/*` calls to backend services
- **Ingress** (Kubernetes only) → Routes `/` → frontend, `/api/books` → books-service, `/api/reviews` → reviews-service

---

## ⚙️ Run Locally (Development)

1. Start MongoDB (either via local install or Docker):
   ```bash
   docker run -d --name mongo -p 27017:27017 mongo:6


Run backend services:

cd books-service
npm install
npm start   # runs on http://localhost:4000

cd ../reviews-service
npm install
npm start   # runs on http://localhost:5000


Run frontend (React dev server):

cd frontend
npm install
npm start   # runs on http://localhost:3000


👉 Thanks to setupProxy.js, the frontend automatically proxies API calls:

/api/books → http://localhost:4000

/api/reviews → http://localhost:5000

🐳 Run with Docker Compose (Production Style)

Build and start all services (frontend served by Nginx, backend services, MongoDB with persistent volume):

docker-compose -f docker-compose.prod.yml up --build


Frontend → http://localhost:3000

Books API (through frontend/Nginx) → http://localhost:3000/api/books

Reviews API (through frontend/Nginx) → http://localhost:3000/api/reviews/:bookId

MongoDB → persists in Docker volume mongo-data

Stop stack:

docker-compose -f docker-compose.prod.yml down

☸️ Run in Kubernetes
1. Apply manifests
kubectl apply -f book-review-platform.yaml


This deploys:

Namespace: book-review-platform

Deployments: mongo, books-service, reviews-service, frontend

Services: ClusterIP for each service

Ingress: Nginx ingress controller must be installed (ingress-nginx)

2. Access the app
http://localhost


Ingress routes:

/ → frontend

/api/books → books-service

/api/reviews → reviews-service

3. MongoDB persistence

PersistentVolumeClaim (mongo-pvc) ensures MongoDB data survives pod restarts.

Verify PVC:

kubectl get pvc -n book-review-platform

4. Tear down without deleting data
# delete workloads but keep PVC
kubectl delete all --all -n book-review-platform


If you delete the namespace or YAML including PVC → data will be deleted unless PV policy is set to Retain.

🚧 Problems Faced & Solutions

Frontend hardcoded localhost → Fixed using relative /api/* paths and Nginx proxy rules.

502 Bad Gateway → Fixed with rewrite rules in nginx.conf.

Mongo connection errors → Fixed by using service DNS mongodb://mongo:27017/bookreviews.

Data loss on restart → Fixed with Docker volumes (local) and PVC (Kubernetes).

🚀 Next Steps

Add authentication (JWT, TLS with Ingress)

Add monitoring/logging (Prometheus, Grafana)

Scale services independently with Kubernetes HPA

CI/CD pipeline for automated builds and deployments