import { apiClient } from "@/src/api/client";
import type { FeedResponse } from "./types";

const DEV_FEED: FeedResponse = {
  items: [
    {
      id: "dev-1",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z1/400/711",
      estimatedPrice: 120000,
      provider: { id: "p-1", name: "Andrés Molina", rating: 4.8, category: "Técnico en fotocopiadoras" },
    },
    {
      id: "dev-2",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z2/400/711",
      estimatedPrice: 80000,
      provider: { id: "p-2", name: "María López", rating: 4.9, category: "Técnico en computadores" },
    },
    {
      id: "dev-3",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z3/400/711",
      estimatedPrice: 50000,
      provider: { id: "p-3", name: "Laura Díaz", rating: 4.7, category: "Cuidado de mascotas" },
    },
    {
      id: "dev-4",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z4/400/711",
      estimatedPrice: 100000,
      provider: { id: "p-4", name: "Ana Martínez", rating: 4.6, category: "Plomería" },
    },
    {
      id: "dev-5",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z5/400/711",
      estimatedPrice: 150000,
      provider: { id: "p-5", name: "Julián Herrera", rating: 4.8, category: "Técnico en fotocopiadoras" },
    },
    {
      id: "dev-6",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z6/400/711",
      estimatedPrice: 60000,
      provider: { id: "p-6", name: "Camila Torres", rating: 4.5, category: "Cuidado de mascotas" },
    },
    {
      id: "dev-7",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z7/400/711",
      estimatedPrice: 90000,
      provider: { id: "p-7", name: "Sebastián Rojas", rating: 4.8, category: "Técnico en computadores" },
    },
    {
      id: "dev-8",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z8/400/711",
      estimatedPrice: 110000,
      provider: { id: "p-8", name: "Mauricio Peña", rating: 4.6, category: "Técnico en fotocopiadoras" },
    },
    {
      id: "dev-9",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z9/400/711",
      estimatedPrice: 70000,
      provider: { id: "p-9", name: "Daniela Cruz", rating: 4.7, category: "Técnico en computadores" },
    },
    {
      id: "dev-10",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z10/400/711",
      estimatedPrice: 130000,
      provider: { id: "p-10", name: "Carlos Méndez", rating: 4.9, category: "Técnico en fotocopiadoras" },
    },
    {
      id: "dev-11",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z11/400/711",
      estimatedPrice: 45000,
      provider: { id: "p-11", name: "Valentina Ríos", rating: 4.4, category: "Electricista" },
    },
    {
      id: "dev-12",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      thumbnailUrl: "https://picsum.photos/seed/z12/400/711",
      estimatedPrice: 200000,
      provider: { id: "p-12", name: "Felipe Cardona", rating: 4.9, category: "Plomería" },
    },
  ],
  page: 1,
  totalPages: 1,
};

export async function getFeed(page: number): Promise<FeedResponse> {
  try {
    const { data } = await apiClient.get<FeedResponse>("/feed", {
      params: { page, limit: 10 },
    });
    return data;
  } catch (error) {
    if (__DEV__) {
      console.warn("[feed] DEV FALLBACK: /feed not available");
      return { ...DEV_FEED, page };
    }
    throw error;
  }
}
