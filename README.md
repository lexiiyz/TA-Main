# Infrastruktur Chatbot AI RAG (Retrieval-Augmented Generation) berbasis Docker & Microservices

Dokumentasi ini disusun untuk memenuhi kebutuhan penyusunan Tugas Akhir (TA) mengenai **Infrastruktur Chatbot berbasis Artificial Intelligence (AI) dengan metode Retrieval-Augmented Generation (RAG)**. Repository ini berisi seluruh konfigurasi orkestrasi container (*Docker Compose*), layanan microservices, gateway komunikasi, database vektor, serta sistem pemantauan performa (*observability*).

---

## 📌 1. Deskripsi Sistem

Sistem ini merupakan infrastruktur terintegrasi yang dirancang untuk mendukung operasional Chatbot AI secara *on-premise* atau *cloud-hosted*. Sistem menggunakan **Ollama** sebagai pemroses *Large Language Model (LLM)* lokal berbasis akselerasi GPU NVIDIA, **ChromaDB** sebagai *Vector Database* untuk penyimpanan data pengetahuan (RAG), **n8n** sebagai engine alur kerja (workflow) dan orkestrasi agen, serta **Go WhatsApp Web Multi-Device (WAGO)** sebagai gateway interaksi pengguna.

---

## 🏗️ 2. Arsitektur Infrastruktur & Komponen

Infrastruktur ini terdiri dari beberapa lapisan (layer) microservices:

### Rincian Layanan (Services)

1. **Orkestrasi Workflow & Agen**:
   * **n8n (`n8n_app`)**: Engine pengatur alur kerja otomatisasi RAG, ekstraksi dokumen, pemrosesan logika chatbot, dan integrasi webhook.
2. **Kecerdasan Buatan & Basis Data Vektor**:
   * **Ollama (`ollama`)**: Server LLM lokal yang diakselerasi menggunakan GPU NVIDIA (memanfaatkan CUDA & Flash Attention).
   * **ChromaDB (`chromadb`)**: Database vektor untuk pencarian kemiripan teks (*vector similarity search*) pada dokumen RAG.
   * **ChromaDB UI (`chromadb_ui`)**: Antarmuka berbasis web untuk pengelolaan *collection* dan data di ChromaDB.
3. **Penyimpanan Data & Memori**:
   * **Redis (`redis_chatbot`)**: Penyimpanan memori percakapan (*chat history*) sementara secara *in-memory*.
   * **RedisInsight (`redisinsight`)**: Dashboard visualisasi dan pengawasan status Redis.
4. **Antarmuka Pengguna & Gateway**:
   * **Sakai Frontend (`sakai_frontend`)**: Web dashboard berbasis React/Vite untuk pengunggahan dokumen dan pengelolaan sistem.
   * **WAGO (`wago_whatsapp`)**: Gateway WhatsApp berbasis Go Multi-Device untuk menangani pesan masuk/keluar.
   * **Nginx Proxy Manager (`npm`)**: Reverse proxy utama pengatur routing domain, SSL/TLS Let's Encrypt, dan keamanan HTTP.
5. **Observabilitas & Pemantauan Performa (Monitoring Stack)**:
   * **Prometheus (`prometheus`)**: Pengumpul metrik performa (*time-series database*).
   * **Grafana (`grafana`)**: Dashboard visualisasi metrik sistem dan pemrosesan GPU.
   * **Node Exporter (`node_exporter`)**: Pengumpul metrik penggunaan CPU, RAM, Disk, dan Jaringan pada server host.
   * **Nvidia Exporter (`nvidia-exporter`)**: DCGM Exporter untuk memantau beban VRAM, suhu, dan utilitas GPU NVIDIA.
   * **Ollama Exporter (`ollama-exporter`)**: Pengumpul metrik spesifik pemrosesan prompt dan latensi model pada Ollama.

---

## ⚙️ 3. Persyaratan Sistem (Prerequisites)

Sebelum menjalankan infrastruktur ini, pastikan sistem host memenuhi spesifikasi berikut:

* **Sistem Operasi**: Linux (Disarankan Ubuntu 22.04 LTS / Debian 12)
* **Perangkat Keras (Rekomendasi Minimal)**:
  * CPU: 4 Cores / 8 Threads
  * RAM: 16 GB atau lebih
  * GPU: NVIDIA GPU dengan VRAM minimal 8 GB (Dukungan CUDA Compute Capability > 7.0)
* **Perangkat Lunak Pendukung**:
  * [Docker Engine](https://docs.docker.com/engine/install/) versi 24.0+
  * [Docker Compose](https://docs.docker.com/compose/install/) versi v2.20+
  * [NVIDIA Driver](https://www.nvidia.com/Download/index.aspx) (Versi 535+)
  * [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html) (Untuk dukungan GPU di Docker)

---

## 🔌 4. Pemetaan Port dan Layanan

| Nama Layanan | Container Port | Host Port (Internal/Local) | Deskripsi Fungsi |
| :--- | :--- | :--- | :--- |
| **Nginx Proxy Manager** | 80, 443, 81 | `80`, `443`, `81` | Reverse Proxy & SSL Manager (Publik) |
| **n8n** | 5678 | `127.0.0.1:5678` | Engine Workflow Chatbot RAG |
| **Sakai Frontend** | 80 | `127.0.0.1:8080` | Web Dashboard Admin / Ingest Document |
| **ChromaDB UI** | 3001 | `127.0.0.1:5050` | Antarmuka Pengelolaan Vector Database |
| **ChromaDB** | 8000 | `127.0.0.1:8001` | API Vector Database |
| **WAGO WhatsApp** | 3000 | `127.0.0.1:3001` | Gateway WhatsApp API |
| **Grafana** | 3000 | `127.0.0.1:3000` | Dashboard Monitoring System |
| **Prometheus** | 9090 | `127.0.0.1:9090` | Server Pengumpul Metrik Monitoring |
| **RedisInsight** | 5540 | `127.0.0.1:5540` | Redis GUI Client |
| **Node Exporter** | 9100 | `127.0.0.1:9100` | Metrik Server Host |
| **NVIDIA Exporter** | 9400 | `127.0.0.1:9400` | Metrik Performa GPU NVIDIA |
| **Ollama Exporter** | 8000 | `127.0.0.1:9102` | Metrik Latensi & Token Ollama LLM |
| **Portainer** | 9000 | `127.0.0.1:9000` | Pengelolaan Container Docker |

> *Catatan: Sebagian besar layanan di-binding ke `127.0.0.1` demi keamanan sistem, dan diakses melalui Nginx Proxy Manager.*

---

## 🚀 5. Panduan Instalasi & Pengoperasian

### 1. Kloning Repository
```bash
git clone git@github.com:USERNAME/chatbot-infra.git
cd chatbot-infra
```

### 2. Konfigurasi Environment Variable
Salin file template `.env.example` menjadi `.env` lalu sesuaikan kredensial dan kata sandi:
```bash
cp .env.example .env
nano .env
```
*Pastikan Anda mengganti password default untuk `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `N8N_BASIC_AUTH_PASSWORD`, dan `CHROMA_SERVER_AUTHN_CREDENTIALS`.*

### 3. Membuat Volume Docker Eksternal (n8n_data)
```bash
docker volume create n8n_data
```

### 4. Menjalankan Seluruh Service Stack
Jalankan Docker Compose dalam mode *detached*:
```bash
docker compose up -d
```

### 5. Memeriksa Status Container
Pastikan seluruh container dalam status `running`:
```bash
docker compose ps
```

### 6. Mengunduh Model LLM ke Ollama
Setelah container `ollama` berjalan, unduh model yang akan digunakan untuk RAG (contoh: `llama3` atau `mistral`):
```bash
docker exec -it ollama ollama pull llama3
```

---

## 📂 6. Struktur Direktori Proyek

```
chatbot-infra/
├── .env.example                  # Template variabel konfigurasi & kredensial
├── .gitignore                    # Daftar pengecualian file untuk kontrol versi Git
├── README.md                     # Dokumentasi formal infrastruktur Tugas Akhir
├── docker-compose.yml            # Berkas definisi utama orkestrasi seluruh container
├── chromadb-ui/                  # Service antarmuka visual ChromaDB
├── go-whatsapp-web-multidevice/  # Service Gateway WhatsApp (WAGO)
├── nginx/                        # Konfigurasi reverse proxy Nginx
├── ollama-exporter/              # Service pengumpul metrik performa Ollama LLM
├── prometheus/                   # Konfigurasi aturan scrape Prometheus
└── sakai-frontend/               # Service antarmuka web Sakai (React/Vite)
```

---

## 📄 7. Lisensi dan Catatan Akademis

Proyek infrastruktur ini dikembangkan sebagai bagian dari penelitian **Tugas Akhir (TA)**. Seluruh konfigurasi dan kode sumber disesuaikan untuk kebutuhan analisis performa, skalabilitas, dan efisiensi arsitektur Chatbot berbasis AI.
