import { NextRequest, NextResponse } from "next/server";
import { getVideoProvider } from "@/lib/ai/providers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await context.params;

    // Mock job ke liye sample video return karo
    if (jobId.startsWith("mock-")) {
      await new Promise((r) => setTimeout(r, 2000));
      return NextResponse.json({
        status: "completed",
        videoUrl:
          "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4",
      });
    }

    const provider = getVideoProvider();
    const status = await (provider as any).getJobStatus(jobId);
    return NextResponse.json(status);
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json(
      { error: "Failed to fetch job status" },
      { status: 500 }
    );
  }
}