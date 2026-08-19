# AgriMem AI

> **"An intelligent agricultural agent that remembers, learns, and grows with every farmer."**
> *Built for the CockroachDB × AWS Hackathon: Build with Agentic Memory.*

---

## 1. Project Overview
AgriMem AI is a production-grade, AI-powered agricultural assistant designed for farmers and agricultural entrepreneurs. Unlike standard stateless chatbots, AgriMem AI features **persistent agentic long-term memory** powered by **CockroachDB Distributed Vector Indexing** and **Amazon Bedrock**.

## 2. Problem Being Solved
Farmers frequently interact with agricultural advisors and AI tools, only to repeat their farm details, soil conditions, previous pest infestations (e.g., aphids, blight), and crop rotations in every new session. AgriMem AI solves this by automatically extracting, embedding, and persistently storing long-term memories in CockroachDB, providing continuous, context-aware, personalized guidance across sessions.

## 3. How Agentic Memory Works
1. **User Interaction**: The farmer chats with AgriMem AI or updates their profile.
2. **Fact Extraction**: The system analyzes messages and identifies key facts (farm size, crops, pest reports, goals).
3. **Vector Embeddings**: Generates vector embeddings via Amazon Titan Embeddings.
4. **CockroachDB Storage**: Stores memories and vectors in CockroachDB tables indexed with high-performance **HNSW vector similarity indexes**.
5. **Semantic Retrieval**: When a farmer asks a new question, the system performs a vector cosine distance search (`<=>`) in CockroachDB to retrieve relevant past memories.
6. **Amazon Bedrock Generation**: Combines the farmer profile, semantic memories, and conversation history into context for Amazon Bedrock (Claude 3) to generate hyper-personalized agricultural advice.

## 4. Architecture
```
┌────────────────────────────────────────────────────────┐
│                      Next.js App                       │
│  (Landing, Dashboard, AI Chat, Memory Dashboard, etc.) │
└───────────┬────────────────────────────────┬───────────┘
            │                                │
     Server Actions / API                  AWS SDK
            │                                │
            ▼                                ▼
┌───────────────────────┐          ┌───────────────────┐
│     CockroachDB       │          │   Amazon Bedrock  │
│  (Relational Data &   │          │  (LLM Generation  │
│   Vector HNSW Index)  │          │   & Embeddings)   │
└───────────────────────┘          └───────────────────┘
```

## 5. Technologies Used
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Next.js API Routes, TypeScript
- **Database**: CockroachDB (Relational & Native Vector Indexing with HNSW)
- **AI & ML**: Amazon Bedrock (Anthropic Claude 3 Haiku & Amazon Titan Embeddings)
- **Security**: JWT session authentication with isolated user memory tenants

## 6. CockroachDB Technologies Used
1. **Distributed Relational Tables**: For users, farmer profiles, conversations, messages, and memories.
2. **Distributed Vector Indexing (HNSW)**: Native `VECTOR` data type and `USING HNSW` cosine distance vector indexing (`vector_cosine_ops`) for instant semantic similarity memory search.

## 7. AWS Services Used
- **Amazon Bedrock**: For state-of-the-art LLM reasoning (Claude 3) and text embeddings (Amazon Titan).

---

## 8. Installation & Local Setup

### Prerequisites
- Node.js 18+ installed
- CockroachDB cluster (Serverless or local)
- AWS Account with Amazon Bedrock model access enabled (Claude 3 & Titan Embeddings)

### Environment Variables (`.env.local`)
Create a `.env.local` file in the root directory:
```env
DATABASE_URL=postgresql://<username>:<password>@<host>:26257/defaultdb?sslmode=verify-full
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
BEDROCK_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
JWT_SECRET=your_super_secure_jwt_secret_key
```

### Running Locally
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Initialize CockroachDB schema using `schema.sql`.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.
"# AgriMem-ai" 
