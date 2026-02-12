import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

// Create queue instance
export const uploadQueue = new Queue("upload-queue", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: 5,
    removeOnFail: 5,
  },
});

// Function to add welcome email job
export async function addFileReadyTask(data: {
  fileName: string;
  destination: string;
  path: string;
}) {
  const job = await uploadQueue.add("file-ready", JSON.stringify(data), {
    priority: 1,
  });
  return job;
}

// Function to get queue statistics
export async function getQueueStats() {
  const counts = await uploadQueue.getJobCounts();
  const waiting = await uploadQueue.getWaiting();
  const active = await uploadQueue.getActive();

  return {
    counts,
    waiting: waiting.length,
    active: active.length,
  };
}

// Function to clean up queue
export async function closeEmailQueue() {
  await uploadQueue.close();
}
