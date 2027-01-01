import type {
  VideoGenerationInput,
  VideoGenerationResult,
  VideoProvider,
} from "./type";

export class MagicHourProvider implements VideoProvider {
  name = "magic-hour";
  private apiKey: string;
  private baseUrl = "https://api.magichour.ai/v1";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateVideo(
    input: VideoGenerationInput
  ): Promise<VideoGenerationResult> {
    const { prompt, imageUrl, duration, model } = input;

    const endpoint = imageUrl
      ? `${this.baseUrl}/image-to-video`
      : `${this.baseUrl}/text-to-video`;

    const supportedModels = ["ltx-2.5", "kling-3.0", "seedance-1.0"];
    const selectedModel = supportedModels.includes(model)
      ? model
      : "ltx-2.5";

    const payload: Record<string, unknown> = {
      model: selectedModel,
      end_seconds: duration,
      style: {
        prompt,
      },
      ...(imageUrl && {
        assets: { image_file_path: imageUrl },
      }),
    };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Magic Hour API error (${res.status}): ${errorText}`);
    }

    const data = await res.json();

    return {
      jobId: data.id ?? data.job_id ?? "unknown",
      status: "processing",
      videoUrl: data.video_url ?? "",
    };
  }

  async getJobStatus(jobId: string): Promise<{
    status: "completed" | "processing" | "failed";
    videoUrl?: string;
  }> {
    // Mock job ke liye turant sample video return karo
    if (jobId.startsWith("mock-")) {
      await new Promise((r) => setTimeout(r, 2000));
      return {
        status: "completed",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      };
    }

    const res = await fetch(`${this.baseUrl}/video-projects/${jobId}`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch job status: ${res.status}`);
    }

    const data = await res.json();
    console.log("Magic Hour raw status response:", JSON.stringify(data, null, 2));

    const rawStatus = String(data.status ?? "").toLowerCase();
    const currentStatus =
      rawStatus === "complete" || rawStatus === "completed"
        ? "completed"
        : rawStatus === "error" || rawStatus === "failed"
        ? "failed"
        : "processing";

    const videoUrl =
      data.download_url ??
      data.video_url ??
      data.url ??
      data.output?.url ??
      data.output?.video_url ??
      data.downloads?.[0]?.url ??
      data.video?.url;

    console.log("Extracted videoUrl:", videoUrl);

    return {
      status: currentStatus,
      videoUrl: videoUrl ?? undefined,
    };
  }
}