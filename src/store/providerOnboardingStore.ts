import { create } from "zustand";

export type DocType = "C.C" | "PPT" | "C.E";

export interface BasicInfoDraft {
  nombre: string;
  docType: DocType;
  docNumber: string;
  birthDate: Date | null;
  phone: string;
  countryCode?: string;
}

export type DocumentType = "cedula" | "extranjeria" | "permiso";

export type DocumentImageType = "front" | "back" | "selfie";

export interface DocumentImages {
  front?: string;
  back?: string;
  selfie?: string;
}

export interface SelectedServiceSummary {
  id: string;
  name: string;
}

export type WorkZoneMethod = "current" | "manual";

export interface WorkZoneDraft {
  method: WorkZoneMethod;
  latitude: number;
  longitude: number;
  radiusKm: number;
}

const BOGOTA_LAT = 4.711;
const BOGOTA_LNG = -74.072;

const defaultWorkZone: WorkZoneDraft = {
  method: "current",
  latitude: BOGOTA_LAT,
  longitude: BOGOTA_LNG,
  radiusKm: 5,
};

interface ProviderOnboardingState {
  basicInfo: BasicInfoDraft | null;
  setBasicInfo: (data: BasicInfoDraft) => void;
  clearBasicInfo: () => void;
  workZone: WorkZoneDraft | null;
  setWorkZone: (data: WorkZoneDraft) => void;
  updateRadius: (radiusKm: number) => void;
  updateCoordinates: (latitude: number, longitude: number) => void;
  clearWorkZone: () => void;
  documentType: DocumentType | null;
  setDocumentType: (type: DocumentType) => void;
  clearDocumentType: () => void;
  documentImages: DocumentImages;
  setDocumentImage: (type: DocumentImageType, uri: string) => void;
  selectedServices: SelectedServiceSummary[];
  setSelectedServices: (services: SelectedServiceSummary[]) => void;
}

const defaultBasicInfo: BasicInfoDraft = {
  nombre: "",
  docType: "C.C",
  docNumber: "",
  birthDate: null,
  phone: "",
};

export const useProviderOnboardingStore = create<ProviderOnboardingState>((set) => ({
  basicInfo: null,

  setBasicInfo: (data) => set({ basicInfo: data }),

  clearBasicInfo: () => set({ basicInfo: null }),

  workZone: null,

  setWorkZone: (data) => set({ workZone: data }),

  updateRadius: (radiusKm) =>
    set((state) => ({
      workZone: state.workZone ? { ...state.workZone, radiusKm } : { ...defaultWorkZone, radiusKm },
    })),

  updateCoordinates: (latitude, longitude) =>
    set((state) => ({
      workZone: state.workZone
        ? { ...state.workZone, latitude, longitude }
        : { ...defaultWorkZone, latitude, longitude },
    })),

  clearWorkZone: () => set({ workZone: null }),

  documentType: null,

  setDocumentType: (type) => set({ documentType: type }),

  clearDocumentType: () => set({ documentType: null }),

  documentImages: {},

  setDocumentImage: (type, uri) =>
    set((state) => ({
      documentImages: {
        ...state.documentImages,
        [type]: uri,
      },
    })),

  selectedServices: [],

  setSelectedServices: (services) => set({ selectedServices: services }),
}));

export function getBasicInfoDraft(): BasicInfoDraft {
  return useProviderOnboardingStore.getState().basicInfo ?? { ...defaultBasicInfo };
}

export function getWorkZoneDraft(): WorkZoneDraft {
  return useProviderOnboardingStore.getState().workZone ?? { ...defaultWorkZone };
}
