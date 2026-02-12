import { Worker } from "bullmq";
import { redisConnection } from "../config/redis";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";

// Process jobs
async function processJob(job: any) {
  console.log(`Processing job ${job.id}: ${job.name}`);
  const data = JSON.parse(job.data);

  const loader = new PDFLoader(data.path);
  const docs = await loader.load();

  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
    apiKey: process.env.OPENAI_API_KEY!,
  });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: process.env.QDRANT_URL!,
      collectionName: "pdf-rag",
    },
  );
  await vectorStore.addDocuments(docs);
}

// Create worker
export function createUploadWorker() {
  const worker = new Worker("upload-queue", processJob, {
    connection: redisConnection,
    concurrency: 100,
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  });

  // Event listeners
  worker.on("completed", (job) => {
    console.log(`✅ Job ${job.id} completed successfully`);
  });

  worker.on("failed", (job, err) => {
    console.error(`❌ Job ${job?.id} failed:`, err.message);
  });

  worker.on("error", (err) => {
    console.error("Worker error:", err);
  });

  worker.on("active", (job) => {
    console.log(`🔄 Job ${job.id} is now active`);
  });

  console.log("📧 Email worker started");
  return worker;
}

// Start worker (if this file is run directly)
if (require.main === module) {
  createUploadWorker();
  console.log("🚀 Worker started successfully. Waiting for jobs...");
}
