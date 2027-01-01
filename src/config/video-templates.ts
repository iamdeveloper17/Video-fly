export type VideoTemplate = {
  id: string;
  title: string;
  category: string;
  prompt: string;
  aspectRatio: string;
  duration: 4 | 8 | 12;
  model: string;
  style: string;
  preview: string;
};

export const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    id: "cinematic-city",
    title: "Cinematic City",
    category: "Cinematic",
    prompt: "Aerial drone shot over a futuristic city skyline at sunset, golden hour lighting, smooth camera movement, ultra cinematic 4k",
    aspectRatio: "16:9",
    duration: 8,
    model: "ltx-2.5",
    style: "Cinematic",
    preview: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&q=80",
  },
  {
    id: "anime-scene",
    title: "Anime Scene",
    category: "Anime",
    prompt: "Anime style girl standing on a rooftop at sunset, wind blowing hair, dramatic sky, studio anime quality",
    aspectRatio: "9:16",
    duration: 4,
    model: "seedance-1.0",
    style: "Anime",
    preview: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80",
  },
  {
    id: "product-reveal",
    title: "Product Reveal",
    category: "Commercial",
    prompt: "Sleek smartphone rotating on a luxury pedestal, studio lighting, soft shadows, product advertisement style",
    aspectRatio: "1:1",
    duration: 4,
    model: "ltx-2.5",
    style: "Realistic",
    preview: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80",
  },
  {
    id: "drone-nature",
    title: "Drone Nature",
    category: "Nature",
    prompt: "Drone shot flying over misty mountains and green valleys, sunrise light, smooth slow motion",
    aspectRatio: "16:9",
    duration: 8,
    model: "kling-3.0",
    style: "Drone Shot",
    preview: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80",
  },
  {
    id: "cyberpunk-street",
    title: "Cyberpunk Street",
    category: "Sci-Fi",
    prompt: "Rainy cyberpunk street at night, neon signs reflecting on wet ground, camera slowly pushing forward, moody cinematic",
    aspectRatio: "16:9",
    duration: 8,
    model: "kling-3.0",
    style: "Cyberpunk",
    preview: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
  },
  {
    id: "fantasy-dragon",
    title: "Fantasy Dragon",
    category: "Fantasy",
    prompt: "Epic fantasy dragon flying over a medieval castle, dramatic clouds, cinematic camera tracking shot",
    aspectRatio: "16:9",
    duration: 12,
    model: "ltx-2.5",
    style: "Cinematic",
    preview: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
  },
];