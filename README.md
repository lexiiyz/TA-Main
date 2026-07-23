# AI RAG (Retrieval-Augmented Generation) Chatbot Infrastructure

This documentation is prepared to fulfill the requirements for the Undergraduate Thesis regarding **AI-based Chatbot Infrastructure using the Retrieval-Augmented Generation (RAG) method**. This repository contains the complete container orchestration configurations (*Docker Compose*), microservices, communication gateways, vector databases, and observability monitoring systems.

---

## 1. System Overview

This system is an integrated infrastructure designed to support on-premise or cloud-hosted AI Chatbot operations. The architecture utilizes **Ollama** as the local Large Language Model (LLM) inference engine accelerated by NVIDIA GPUs, **ChromaDB** as the Vector Database for knowledge retrieval (RAG), **n8n** as the workflow automation and agent orchestration engine, and **Go WhatsApp Web Multi-Device (WAGO)** as the user communication gateway.

---

## 2. Infrastructure Architecture & Components

The infrastructure consists of several microservice layers:

### Services Breakdown

1. **Workflow & Agent Orchestration**:
   * **n8n (`n8n_app`)**: Workflow engine managing RAG automation, document extraction, chatbot logic processing, and webhook integrations.
2. **Artificial Intelligence & Vector Database**:
   * **Ollama (`ollama`)**: Local LLM server accelerated using NVIDIA GPUs (utilizing CUDA & Flash Attention).
   * **ChromaDB (`chromadb`)**: Vector database for vector similarity search on RAG knowledge base documents.
   * **ChromaDB UI (`chromadb_ui`)**: Web-based administration interface for managing ChromaDB collections and vectors.
3. **Data Storage & Memory**:
   * **Redis (`redis_chatbot`)**: In-memory data store for transient conversation history.
   * **RedisInsight (`redisinsight`)**: GUI dashboard for Redis monitoring and management.
4. **User Interfaces & Gateways**:
   * **Sakai Frontend (`sakai_frontend`)**: React/Vite-based web dashboard for document ingestion and system administration.
   * **WAGO (`wago_whatsapp`)**: Go-based WhatsApp Multi-Device gateway for handling incoming and outgoing messages.
   * **Nginx Proxy Manager (`npm`)**: Primary reverse proxy managing domain routing, Let's Encrypt SSL/TLS certificates, and HTTP security.
5. **Observability & Monitoring Stack**:
   * **Prometheus (`prometheus`)**: Time-series database for performance metrics collection.
   * **Grafana (`grafana`)**: Visualization dashboard for system metrics and GPU utilization.
   * **Node Exporter (`node_exporter`)**: Host server metrics collector (CPU, RAM, Disk, Network).
   * **Nvidia Exporter (`nvidia-exporter`)**: DCGM Exporter monitoring NVIDIA GPU VRAM, temperature, and utilization.
   * **Ollama Exporter (`ollama-exporter`)**: Exporter tracking prompt processing metrics and model latency for Ollama.

---

## 3. System Prerequisites

Ensure the host environment meets the following specifications prior to deployment:

* **Operating System**: Linux (Ubuntu 22.04 LTS or Debian 12 recommended)
* **Hardware Requirements (Minimum Recommended)**:
  * CPU: 4 Cores / 8 Threads
  * RAM: 16 GB or higher
  * GPU: NVIDIA GPU with at least 8 GB VRAM (CUDA Compute Capability > 7.0)
* **Prerequisite Software**:
  * [Docker Engine](https://docs.docker.com/engine/install/) version 24.0+
  * [Docker Compose](https://docs.docker.com/compose/install/) version v2.20+
  * [NVIDIA Driver](https://www.nvidia.com/Download/index.aspx) (Version 535+)
  * [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html) (for Docker GPU support)

---

## 4. Port and Service Mapping

| Service Name | Container Port | Host Port (Internal/Local) | Function Description |
| :--- | :--- | :--- | :--- |
| **Nginx Proxy Manager** | 80, 443, 81 | `80`, `443`, `81` | Public Reverse Proxy & SSL Manager |
| **n8n** | 5678 | `127.0.0.1:5678` | RAG Chatbot Workflow Engine |
| **Sakai Frontend** | 80 | `127.0.0.1:8080` | Admin & Document Ingestion Web Dashboard |
| **ChromaDB UI** | 3001 | `127.0.0.1:5050` | Vector Database Administration UI |
| **ChromaDB** | 8000 | `127.0.0.1:8001` | Vector Database API |
| **WAGO WhatsApp** | 3000 | `127.0.0.1:3001` | WhatsApp Gateway API |
| **Grafana** | 3000 | `127.0.0.1:3000` | Monitoring System Dashboard |
| **Prometheus** | 9090 | `127.0.0.1:9090` | Metrics Collector Server |
| **RedisInsight** | 5540 | `127.0.0.1:5540` | Redis GUI Management Client |
| **Node Exporter** | 9100 | `127.0.0.1:9100` | Host Machine System Metrics |
| **NVIDIA Exporter** | 9400 | `127.0.0.1:9400` | NVIDIA GPU Performance Metrics |
| **Ollama Exporter** | 8000 | `127.0.0.1:9102` | Ollama LLM Latency & Token Metrics |
| **Portainer** | 9000 | `127.0.0.1:9000` | Docker Container Management Interface |

> *Note: Most internal services are bound to `127.0.0.1` for security and routed through Nginx Proxy Manager.*

---

## 5. Installation and Operation Guide

### 1. Clone Repository
```bash
git clone https://github.com/lexiiyz/TA-Main.git
cd TA-Main
```

### 2. Configure Environment Variables
Copy the template `.env.example` file to `.env` and adjust credentials:
```bash
cp .env.example .env
nano .env
```
*Ensure default passwords for `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `N8N_BASIC_AUTH_PASSWORD`, and `CHROMA_SERVER_AUTHN_CREDENTIALS` are updated.*

### 3. Create External Docker Volume (n8n_data)
```bash
docker volume create n8n_data
```

### 4. Deploy Infrastructure Stack
Execute Docker Compose in detached mode:
```bash
docker compose up -d
```

### 5. Verify Container Status
Confirm all containers are in `running` status:
```bash
docker compose ps
```

### 6. Pull LLM Model to Ollama
Once the `ollama` container is running, pull the model to be used for RAG (e.g., `llama3` or `mistral`):
```bash
docker exec -it ollama ollama pull llama3
```

---

## 6. Project Directory Structure

```
chatbot-infra/
├── .env.example                  # Environment configuration template & credentials sample
├── .gitignore                    # Git version control ignore definitions
├── README.md                     # Formal Undergraduate Thesis documentation
├── docker-compose.yml            # Primary container orchestration definition file
├── chromadb-ui/                  # ChromaDB visual administration service
├── go-whatsapp-web-multidevice/  # WhatsApp Gateway service (WAGO)
├── nginx/                        # Nginx reverse proxy configuration
├── ollama-exporter/              # Ollama LLM metrics exporter service
├── prometheus/                   # Prometheus scrape rules configuration
└── sakai-frontend/               # Sakai web interface service (React/Vite)
```

---

## 7. License and Academic Note

This infrastructure project was developed as part of an **Undergraduate Thesis (Tugas Akhir)** research. All configurations and source code are tailored to evaluate performance, scalability, and architectural efficiency of AI-based Chatbot systems.
