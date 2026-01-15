# 📚 Tổng Quan: Hệ Thống Multi-Agent Trả Lời Câu Hỏi Tiếng Việt

## 1. Giới Thiệu

Đây là một hệ thống **Multi-Agent RAG (Retrieval-Augmented Generation)** được thiết kế để trả lời các câu hỏi trắc nghiệm tiếng Việt đa lĩnh vực. Hệ thống sử dụng kiến trúc đa tác tử (multi-agent) với khả năng phân loại câu hỏi thông minh và định tuyến đến agent chuyên biệt phù hợp.

---

## 2. Bài Toán

### 2.1 Mô Tả
- **Input**: Câu hỏi trắc nghiệm tiếng Việt với nhiều lựa chọn (thường là A, B, C, D)
- **Output**: Đáp án đúng nhất
- **Phạm vi**: Câu hỏi đa dạng về chủ đề:
  - **Toán học/Logic**: Tính toán, phương trình, xác suất, vật lý, hóa học
  - **Kiến thức**: Lịch sử, địa lý, văn hóa, pháp luật Việt Nam
  - **Đọc hiểu**: Phân tích đoạn văn bản cho trước
  - **Nội dung nhạy cảm**: Cần nhận diện và từ chối trả lời

### 2.2 Thách Thức Kỹ Thuật
1. **Đa dạng loại câu hỏi**: Mỗi loại cần chiến lược xử lý khác nhau
2. **Ngôn ngữ tiếng Việt**: Embedding, chunking, và prompt phải tối ưu cho tiếng Việt
3. **Độ chính xác**: Yêu cầu trả lời chính xác, có cơ sở, không đoán mò
4. **Khả năng mở rộng**: Dễ dàng thêm nguồn kiến thức mới

---

## 3. Kiến Trúc Multi-Agent

### 3.1 Tổng Quan Workflow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CÂU HỎI ĐẦU VÀO                                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        🔀 ROUTER AGENT (Small Model)                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ • Fast-track: Nhận diện nhanh bằng keyword (LaTeX, từ khóa toán...) │    │
│  │ • Slow-track: Phân loại bằng LLM khi không rõ ràng                  │    │
│  │ • Output: toxic | direct | math | rag                               │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
          │                    │                    │                    │
          ▼                    ▼                    ▼                    ▼
    ┌──────────┐        ┌──────────┐        ┌──────────┐        ┌──────────┐
    │ 🚫 TOXIC │        │ 📖 DIRECT│        │ 🧮 LOGIC │        │ 🔍 RAG   │
    │  AGENT   │        │  AGENT   │        │  AGENT   │        │  AGENT   │
    │ (Refusal)│        │(Zero-shot)│       │(Code Gen)│        │(Retrieve)│
    └──────────┘        └──────────┘        └──────────┘        └──────────┘
          │                    │                    │                    │
          └────────────────────┴────────────────────┴────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ĐÁP ÁN CUỐI CÙNG                                │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Chi Tiết Các Agent

#### 🔀 Router Agent (Bộ Phân Loại)
| Thuộc tính | Giá trị |
|------------|---------|
| **Model** | Small Model (nhanh, chi phí thấp) |
| **Nhiệm vụ** | Phân loại câu hỏi vào 4 nhóm |
| **Chiến lược** | Hybrid: Keyword matching + LLM classification |

**Quy trình phân loại (theo thứ tự ưu tiên):**
1. **Toxic**: Nội dung vi phạm pháp luật, phản động, nhạy cảm
2. **Direct**: Câu hỏi đọc hiểu có đoạn văn đi kèm
3. **Math**: Bài toán tính toán, công thức, logic
4. **RAG**: Câu hỏi kiến thức cần tra cứu

---

#### 📖 Direct Answer Agent (Đọc Hiểu)
| Thuộc tính | Giá trị |
|------------|---------|
| **Model** | Large Model |
| **Nhiệm vụ** | Trả lời câu hỏi đọc hiểu |
| **Đặc điểm** | Zero-shot, không cần retrieval |

**Khi nào được kích hoạt:**
- Câu hỏi chứa đoạn văn bản dài (>50 từ)
- Có từ khóa: "đoạn thông tin", "đoạn văn", "bài đọc", "căn cứ vào đoạn"

---

#### 🧮 Logic Solver Agent (Giải Toán)
| Thuộc tính | Giá trị |
|------------|---------|
| **Model** | Large Model |
| **Nhiệm vụ** | Giải bài toán bằng code Python |
| **Kỹ thuật** | Program-Aided Language Model (PAL) |

**Workflow chi tiết:**
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ LLM sinh    │────▶│ Validate    │────▶│ Execute     │
│ Python code │     │ Syntax      │     │ trong REPL  │
└─────────────┘     └─────────────┘     └─────────────┘
                           │                   │
                           │ Lỗi syntax        │ Lỗi runtime
                           ▼                   ▼
                    ┌─────────────────────────────┐
                    │    Self-Correction Loop     │
                    │    (Tối đa 5 lần retry)     │
                    └─────────────────────────────┘
                                   │
                                   │ Vẫn thất bại
                                   ▼
                    ┌─────────────────────────────┐
                    │  Fallback: Text Reasoning   │
                    │  (Chain-of-Thought)         │
                    └─────────────────────────────┘
```

**Tính năng đặc biệt:**
- Syntax validation trước khi execute
- Placeholder detection (phát hiện code chưa hoàn chỉnh)
- Tự động thêm `print()` nếu thiếu
- Fallback về reasoning thuần text khi code thất bại

---

#### 🔍 Knowledge RAG Agent (Tra Cứu Kiến Thức)
| Thuộc tính | Giá trị |
|------------|---------|
| **Model** | Large Model (answering) + Small Model (reranking) |
| **Nhiệm vụ** | Trả lời câu hỏi kiến thức |
| **Kỹ thuật** | Two-Stage Retrieval với LLM Reranking |

**Workflow chi tiết:**
```
┌─────────────────────────────────────────────────────────────┐
│                    STAGE 1: RETRIEVE                         │
│  ┌─────────┐      ┌─────────────┐      ┌─────────────────┐  │
│  │ Query   │─────▶│ Embedding   │─────▶│ Vector Search   │  │
│  │         │      │ (Viet BiEnc)│      │ (Top-K = 10)    │  │
│  └─────────┘      └─────────────┘      └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    STAGE 2: RERANK                           │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Small Model đánh giá độ liên quan của 10 documents  │    │
│  │ → Chọn ra Top-3 relevant nhất                       │    │
│  └─────────────────────────────────────────────────────┘    │
│  Fallback: Keyword matching nếu LLM rerank thất bại         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    STAGE 3: GENERATE                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Large Model sinh câu trả lời dựa trên context       │    │
│  │ Fallback → Direct Agent nếu context không hữu ích   │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Dữ Liệu (Data)

### 4.1 Cấu Trúc Dữ Liệu
```
data/
├── data/
│   ├── phap_luat/     # Văn bản pháp luật Việt Nam
│   └── wikipedia/     # Bài viết Wikipedia tiếng Việt
└── qdrant_storage/    # Vector Database đã được index
```

### 4.2 Data Pipeline

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   CRAWLING   │───▶│   PARSING    │───▶│ PREPROCESSING│───▶│   CHUNKING   │
│  (Firecrawl) │    │(JSON/PDF/DOC)│    │  (Vietnamese)│    │ (1000 chars) │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
                                                                    │
                                                                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────────────────────────┐
│   STORAGE    │◀───│  EMBEDDING   │◀───│      TITLE-AWARE CHUNKING        │
│   (Qdrant)   │    │(Viet BiEnc)  │    │ (Prepend title vào mỗi chunk)    │
└──────────────┘    └──────────────┘    └──────────────────────────────────┘
```

**Preprocessing cho tiếng Việt:**
- Unicode normalization (NFC)
- Whitespace cleaning
- Title-aware chunking: Thêm tiêu đề vào đầu mỗi chunk để cải thiện semantic matching

**Cấu hình chunking:**
| Parameter | Giá trị |
|-----------|---------|
| Chunk size | 1000 characters |
| Chunk overlap | 200 characters |
| Top-K retrieval | 10 documents |
| Top-K rerank | 3 documents |

### 4.3 Format Input/Output

**Input (JSON):**
```json
[
  {
    "qid": "Q001",
    "question": "Thủ đô của Việt Nam là gì?",
    "choices": ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Huế"]
  }
]
```

**Output (CSV):**
```csv
qid,answer
Q001,A
Q002,B
```

---

## 5. Công Nghệ Sử Dụng

### 5.1 Tech Stack

| Thành phần | Công nghệ | Mục đích |
|------------|-----------|----------|
| **Orchestration** | LangGraph | Định nghĩa workflow multi-agent |
| **LLM Framework** | LangChain | Tích hợp LLM và tools |
| **Vector Database** | Qdrant | Lưu trữ và tìm kiếm vector |
| **Embedding** | Vietnamese Bi-encoder (BKAI) | Encode text tiếng Việt |
| **Code Execution** | PythonREPL | Chạy code Python động |
| **Web Crawler** | Firecrawl | Thu thập dữ liệu web |
| **Document Parser** | pypdf, python-docx | Đọc PDF, DOCX |
| **Prompt Templates** | Jinja2 | Quản lý prompt |
| **API** | FastAPI | Backend API |
| **Frontend** | React + Vite | Giao diện người dùng |
| **Package Manager** | uv | Quản lý dependencies Python |

### 5.2 Dependencies Chính
```
langgraph>=0.2.0          # Multi-agent orchestration
langchain>=0.3.0          # LLM framework
langchain-qdrant>=0.2.0   # Qdrant integration
qdrant-client>=1.12.0     # Vector DB client
sentence-transformers>=5.1.2  # Embedding models
torch>=2.0.0              # Deep learning
jinja2>=3.1.0             # Prompt templates
```

---

## 6. Models

### 6.1 Kiến Trúc Dual-Model

Hệ thống sử dụng 2 loại model với vai trò khác nhau:

```
┌─────────────────────────────────────────────────────────────┐
│                      SMALL MODEL                             │
│  • Nhanh, chi phí thấp                                      │
│  • Dùng cho: Router, Reranker                               │
│  • Ví dụ: Mistral Nemotron                                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      LARGE MODEL                             │
│  • Chất lượng cao, reasoning tốt                            │
│  • Dùng cho: Logic Solver, RAG Answering, Direct Answer     │
│  • Ví dụ: Llama 3.3 70B                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    EMBEDDING MODEL                           │
│  • Chuyên biệt cho tiếng Việt                               │
│  • Dùng cho: Vector search trong RAG                        │
│  • Model: bkai-foundation-models/vietnamese-bi-encoder      │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 Cấu Hình Model (Có thể thay đổi qua .env)

| Biến môi trường | Mô tả | Mặc định |
|-----------------|-------|----------|
| `MODEL_SMALL` | Model nhỏ cho routing/reranking | mistralai/mistral-nemotron |
| `MODEL_LARGE` | Model lớn cho answering | llama-3.3-70b-versatile |
| `EMBEDDING_MODEL` | Model embedding tiếng Việt | bkai-foundation-models/vietnamese-bi-encoder |

---

## 7. Tính Năng Đặc Biệt

### 7.1 Intelligent Routing
- **Fast-track**: Phát hiện nhanh bằng keyword matching
- **Slow-track**: LLM classification cho trường hợp phức tạp
- **Toxic detection**: Tự động từ chối nội dung nhạy cảm

### 7.2 Program-Aided Language Model (PAL)
- Sinh code Python để giải toán thay vì dựa vào LLM hallucination
- Syntax validation trước khi execute
- Self-correction loop với tối đa 5 lần retry
- Fallback về text reasoning khi code thất bại

### 7.3 Two-Stage RAG với LLM Reranking
- Stage 1: Retrieve top-10 documents bằng vector similarity
- Stage 2: LLM rerank chọn top-3 relevant nhất
- Fallback: Keyword matching nếu LLM rerank thất bại

### 7.4 Robust Checkpointing & Resume
- Real-time saving vào JSONL log file
- Tự động resume khi bị gián đoạn
- Auto-detection rate limit (HTTP 429/401)
- Emergency CSV generation khi bị rate limit

### 7.5 Answer Extraction
- Explicit pattern matching: "Đáp án: A", "Answer: B"
- Safe fallback thay vì đoán mò từ response không rõ ràng

---

## 8. Cấu Trúc Thư Mục

```
vietnam-multi-agent/
├── api.py                 # FastAPI backend
├── main.py                # Entry point chính (có resume)
├── predict.py             # Entry point cho deployment
│
├── src/
│   ├── config.py          # Cấu hình hệ thống
│   ├── graph.py           # Định nghĩa LangGraph workflow
│   ├── state.py           # Schema trạng thái (GraphState)
│   ├── pipeline.py        # Logic thực thi pipeline
│   │
│   ├── nodes/             # Các agent nodes
│   │   ├── router.py      # Router Agent
│   │   ├── rag.py         # Knowledge RAG Agent
│   │   ├── logic.py       # Logic Solver Agent
│   │   └── direct.py      # Direct Answer Agent
│   │
│   ├── templates/         # Prompt templates (Jinja2)
│   │   ├── router.j2      # Prompt phân loại
│   │   ├── rag.j2         # Prompt RAG
│   │   ├── logic_solver.j2# Prompt giải toán
│   │   └── direct_answer.j2# Prompt đọc hiểu
│   │
│   ├── data_processing/   # Xử lý dữ liệu
│   └── utils/             # Utilities
│
├── scripts/
│   ├── crawl.py           # Script crawl web
│   └── ingest.py          # Script ingest vào Vector DB
│
├── data/                  # Dữ liệu
│   ├── data/              # Raw data
│   └── qdrant_storage/    # Vector Database
│
└── frontend/              # React frontend
```

---

## 9. Hướng Dẫn Sử Dụng

### 9.1 Cài Đặt
```bash
# Clone repository
git clone <repo-url>
cd vietnam-multi-agent

# Cài đặt dependencies
uv sync

# Cấu hình environment
cp .env.example .env
# Chỉnh sửa .env với API keys của bạn
```

### 9.2 Chạy Hệ Thống
```bash
# Chạy pipeline (development mode với resume)
uv run python main.py

# Chạy API server
uv run python api.py
```

### 9.3 Thêm Dữ Liệu Mới
```bash
# Crawl website
uv run python scripts/crawl.py --url https://example.com --mode links

# Ingest vào Vector DB
uv run python scripts/ingest.py data/crawled/*.json --append
```

---

## 10. Tổng Kết

Hệ thống Multi-Agent này được thiết kế với các nguyên tắc:

1. **Modular**: Mỗi agent có nhiệm vụ riêng biệt, dễ bảo trì và mở rộng
2. **Intelligent Routing**: Tối ưu hóa việc xử lý từng loại câu hỏi
3. **Vietnamese-first**: Tối ưu cho ngôn ngữ tiếng Việt
4. **Fault-tolerant**: Checkpointing, resume, và graceful degradation
5. **Hybrid Approach**: Kết hợp code execution (PAL) và text reasoning

Kiến trúc multi-agent cho phép hệ thống xử lý hiệu quả các câu hỏi đa dạng bằng cách định tuyến đến agent chuyên biệt phù hợp nhất.
