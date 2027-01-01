export type ImageTemplate = {
  id: string;
  title: string;
  category: string;
  prompt: string;
  aspectRatio: string;
  quality: string;
  style: string;
  preview: string; // Unsplash / gradient placeholder URL
};

export const IMAGE_TEMPLATES: ImageTemplate[] = [
  {
    id: "cinematic-portrait",
    title: "Cinematic Portrait",
    category: "Portrait",
    prompt: "Close-up cinematic portrait of a person, dramatic rim lighting, shallow depth of field, film grain, 85mm lens, ultra detailed skin texture",
    aspectRatio: "4:3",
    quality: "high",
    style: "Cinematic",
    preview: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
  },
  {
    id: "anime-hero",
    title: "Anime Hero",
    category: "Anime",
    prompt: "Anime style hero character standing on a rooftop at sunset, vibrant colors, detailed hair, dynamic pose, studio quality illustration",
    aspectRatio: "9:16",
    quality: "high",
    style: "Anime",
    preview: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80",
  },
  {
    id: "cyberpunk-city",
    title: "Cyberpunk City",
    category: "Sci-Fi",
    prompt: "Futuristic cyberpunk city street at night, neon signs, rain reflections, flying cars, ultra detailed, 8k cinematic",
    aspectRatio: "16:9",
    quality: "ultra",
    style: "Cyberpunk",
    preview: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
  },
  {
    id: "product-ad",
    title: "Product Ad",
    category: "Commercial",
    prompt: "Studio product photography of a sleek smartphone on a marble pedestal, soft gradient background, studio lighting, commercial advertisement quality",
    aspectRatio: "1:1",
    quality: "high",
    style: "Photorealistic",
    preview: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80",
  },
  {
    id: "fantasy-landscape",
    title: "Fantasy Landscape",
    category: "Fantasy",
    prompt: "Epic fantasy floating islands with waterfalls, glowing castle, magical sunset sky, detailed matte painting, cinematic scale",
    aspectRatio: "16:9",
    quality: "ultra",
    style: "Cinematic",
    preview: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
  },
  {
    id: "studio-headshot",
    title: "Studio Headshot",
    category: "Portrait",
    prompt: "Professional studio headshot of a person, softbox lighting, neutral gray background, sharp focus, corporate profile photo",
    aspectRatio: "1:1",
    quality: "high",
    style: "Studio Portrait",
    preview: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  },
  {
    id: "3d-character",
    title: "3D Character",
    category: "3D",
    prompt: "Cute stylized 3D character mascot, Pixar style render, soft lighting, vibrant colors, clean background",
    aspectRatio: "1:1",
    quality: "high",
    style: "3D Render",
    preview: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80",
  },
  {
    id: "watercolor-art",
    title: "Watercolor Art",
    category: "Art",
    prompt: "Dreamy watercolor painting of a quiet village street, soft pastel colors, paper texture, artistic brush strokes",
    aspectRatio: "4:3",
    quality: "standard",
    style: "Watercolor",
    preview: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400&q=80",
  },
];