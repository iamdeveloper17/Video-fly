export interface VideoGenerationInput {
  prompt: string;
  imageUrl?: string;
  duration: 4 | 8 | 12;
  model: string;
}

export interface VideoGenerationResult {
  videoUrl: string;
  jobId: string;
  status: "completed" | "processing" | "failed";
}

export interface VideoProvider {
  name: string;
  generateVideo(input: VideoGenerationInput): Promise<VideoGenerationResult>;
}