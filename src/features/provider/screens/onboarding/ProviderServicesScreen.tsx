import { useState, useMemo, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Modal,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useProviderOnboardingStore } from "@/src/store/providerOnboardingStore";

type SkillLevel = "basico" | "intermedio" | "avanzado";

type ServiceItem = { id: string; name: string };

type Subcategory = {
  id: string;
  name: string;
  services: ServiceItem[];
};

type Category = {
  id: string;
  name: string;
  subcategories: Subcategory[];
};

type ProviderServiceEntry = {
  categoryId: string;
  subcategoryId: string;
  serviceId: string;
  name: string;
  skillLevel: SkillLevel;
  isCustom: boolean;
};

const PROVIDER_SERVICE_STRUCTURE: Category[] = [
  {
    id: "tecnologia",
    name: "Tecnología",
    subcategories: [
      {
        id: "tec-computadores",
        name: "Técnicos en computadores",
        services: [
          { id: "tec-comp-formateo", name: "Formateo" },
          { id: "tec-comp-disco", name: "Cambio de disco" },
          { id: "tec-comp-limpieza", name: "Limpieza interna" },
        ],
      },
      {
        id: "tec-redes",
        name: "Técnicos en redes",
        services: [
          { id: "tec-red-router", name: "Instalación router" },
          { id: "tec-red-cableado", name: "Cableado estructurado" },
        ],
      },
    ],
  },
  {
    id: "hogar",
    name: "Hogar",
    subcategories: [
      {
        id: "hogar-limpieza",
        name: "Limpieza",
        services: [
          { id: "hogar-limp-profunda", name: "Limpieza profunda" },
          { id: "hogar-limp-postobra", name: "Limpieza post-obra" },
        ],
      },
    ],
  },
  {
    id: "automotriz",
    name: "Automotriz",
    subcategories: [
      {
        id: "auto-mecanica",
        name: "Mecánica general",
        services: [
          { id: "auto-mec-aceite", name: "Cambio de aceite" },
          { id: "auto-mec-frenos", name: "Revisión de frenos" },
        ],
      },
    ],
  },
];

const SKILL_OPTIONS: { value: SkillLevel; label: string }[] = [
  { value: "basico", label: "Básico" },
  { value: "intermedio", label: "Intermedio" },
  { value: "avanzado", label: "Avanzado" },
];

function matchesQuery(text: string, query: string): boolean {
  return text.trim().toLowerCase().includes(query.trim().toLowerCase());
}

function filterStructureBySearch(structure: Category[], query: string): Category[] {
  const q = query.trim();
  if (!q) return structure;
  return structure
    .map((category) => {
      const categoryMatches = matchesQuery(category.name, q);
      const subcategories = category.subcategories
        .map((sub) => {
          const subMatches = matchesQuery(sub.name, q);
          const services = sub.services.filter(
            (s) => matchesQuery(s.name, q) || subMatches || categoryMatches
          );
          if (services.length === 0 && !subMatches && !categoryMatches) return null;
          return {
            ...sub,
            services: subMatches || categoryMatches ? sub.services : services,
          } as Subcategory;
        })
        .filter((s): s is Subcategory => s !== null);
      if (subcategories.length === 0) return null;
      return { ...category, subcategories } as Category;
    })
    .filter((c): c is Category => c !== null);
}

function getCustomServicesForSubcategory(
  entries: ProviderServiceEntry[],
  categoryId: string,
  subcategoryId: string
): ServiceItem[] {
  return entries
    .filter(
      (e) =>
        e.categoryId === categoryId &&
        e.subcategoryId === subcategoryId &&
        e.isCustom
    )
    .map((e) => ({ id: e.serviceId, name: e.name }));
}

function isEntrySelected(
  entries: ProviderServiceEntry[],
  keys: {
    categoryId: string;
    subcategoryId: string;
    serviceId: string;
  }
): boolean {
  return entries.some(
    (e) =>
      e.categoryId === keys.categoryId &&
      e.subcategoryId === keys.subcategoryId &&
      e.serviceId === keys.serviceId
  );
}

function getEntrySkillLevel(
  entries: ProviderServiceEntry[],
  keys: {
    categoryId: string;
    subcategoryId: string;
    serviceId: string;
  }
): SkillLevel | null {
  const e = entries.find(
    (x) =>
      x.categoryId === keys.categoryId &&
      x.subcategoryId === keys.subcategoryId &&
      x.serviceId === keys.serviceId
  );
  return e?.skillLevel ?? null;
}

function addEntry(
  entries: ProviderServiceEntry[],
  entry: ProviderServiceEntry
): ProviderServiceEntry[] {
  if (
    entries.some(
      (e) =>
        e.categoryId === entry.categoryId &&
        e.subcategoryId === entry.subcategoryId &&
        e.serviceId === entry.serviceId
    )
  )
    return entries;
  return [...entries, entry];
}

function removeEntry(
  entries: ProviderServiceEntry[],
  keys: {
    categoryId: string;
    subcategoryId: string;
    serviceId: string;
  }
): ProviderServiceEntry[] {
  return entries.filter(
    (e) =>
      !(
        e.categoryId === keys.categoryId &&
        e.subcategoryId === keys.subcategoryId &&
        e.serviceId === keys.serviceId
      )
  );
}

function updateEntrySkillLevel(
  entries: ProviderServiceEntry[],
  keys: {
    categoryId: string;
    subcategoryId: string;
    serviceId: string;
  },
  skillLevel: SkillLevel
): ProviderServiceEntry[] {
  return entries.map((e) =>
    e.categoryId === keys.categoryId &&
    e.subcategoryId === keys.subcategoryId &&
    e.serviceId === keys.serviceId
      ? { ...e, skillLevel }
      : e
  );
}

function generateCustomServiceId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  tecnologia: "laptop-outline",
  hogar: "home-outline",
  automotriz: "car-outline",
};

// --- Service row: checkbox + name + level selector ---
function ServiceRow({
  categoryId,
  subcategoryId,
  service,
  entries,
  onEntriesChange,
}: {
  categoryId: string;
  subcategoryId: string;
  service: ServiceItem;
  entries: ProviderServiceEntry[];
  onEntriesChange: (next: ProviderServiceEntry[]) => void;
}) {
  const selected = isEntrySelected(entries, {
    categoryId,
    subcategoryId,
    serviceId: service.id,
  });
  const skillLevel =
    getEntrySkillLevel(entries, {
      categoryId,
      subcategoryId,
      serviceId: service.id,
    }) ?? "basico";

  const [levelDropdownOpen, setLevelDropdownOpen] = useState(false);

  const handleToggle = useCallback(() => {
    if (selected) {
      onEntriesChange(
        removeEntry(entries, { categoryId, subcategoryId, serviceId: service.id })
      );
    } else {
      onEntriesChange(
        addEntry(entries, {
          categoryId,
          subcategoryId,
          serviceId: service.id,
          name: service.name,
          skillLevel: "basico",
          isCustom: false,
        })
      );
    }
  }, [selected, entries, categoryId, subcategoryId, service, onEntriesChange]);

  const handleLevelChange = useCallback(
    (level: SkillLevel) => {
      onEntriesChange(
        updateEntrySkillLevel(
          entries,
          { categoryId, subcategoryId, serviceId: service.id },
          level
        )
      );
      setLevelDropdownOpen(false);
    },
    [entries, categoryId, subcategoryId, service.id, onEntriesChange]
  );

  const levelLabel = SKILL_OPTIONS.find((o) => o.value === skillLevel)?.label ?? "Básico";

  return (
    <View className="flex-row items-center gap-3 py-2.5 border-b border-zuli-neutral-100">
      <Pressable
        onPress={handleToggle}
        className="w-5 h-5 rounded border-2 items-center justify-center shrink-0"
        style={{
          borderColor: selected ? "#3b82f6" : "#e5e7eb",
          backgroundColor: selected ? "#3b82f6" : "#fff",
        }}
      >
        {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
      </Pressable>
      <Text
        className="flex-1 text-base text-zuli-text-primary min-w-0"
        numberOfLines={1}
      >
        {service.name}
      </Text>
      <View>
        <Pressable
          onPress={() => selected && setLevelDropdownOpen(true)}
          disabled={!selected}
          className={`rounded-full pl-3 pr-8 py-2 min-w-[100px] flex-row items-center ${
            selected
              ? skillLevel === "avanzado"
                ? "bg-zuli-primary-500 border border-zuli-primary-500"
                : skillLevel === "intermedio"
                  ? "bg-zuli-primary-100 border border-zuli-primary-500"
                  : "bg-zuli-primary-50 border border-zuli-primary-500"
              : "bg-zuli-neutral-100 border border-zuli-neutral-200"
          }`}
        >
          <Text
            className="text-sm font-medium"
            style={{
              color: selected
                ? skillLevel === "avanzado"
                  ? "#fff"
                  : "#3b82f6"
                : "#6b7280",
            }}
          >
            {levelLabel}
          </Text>
          <Ionicons
            name="chevron-down"
            size={16}
            color={
              selected
                ? skillLevel === "avanzado"
                  ? "#fff"
                  : "#3b82f6"
                : "#6b7280"
            }
            style={{ position: "absolute", right: 10 }}
          />
        </Pressable>
        <Modal
          visible={levelDropdownOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setLevelDropdownOpen(false)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/40 justify-center px-6"
            activeOpacity={1}
            onPress={() => setLevelDropdownOpen(false)}
          >
            <View className="bg-zuli-surface rounded-xl overflow-hidden">
              {SKILL_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  className="px-4 py-3.5 border-b border-zuli-border"
                  onPress={() => handleLevelChange(opt.value)}
                >
                  <Text className="text-base text-zuli-text-primary">
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    </View>
  );
}

// --- Add custom service: link → inline input + level + Guardar / Cancelar ---
function AddCustomService({
  categoryId,
  subcategoryId,
  entries,
  onEntriesChange,
}: {
  categoryId: string;
  subcategoryId: string;
  entries: ProviderServiceEntry[];
  onEntriesChange: (next: ProviderServiceEntry[]) => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customLevel, setCustomLevel] = useState<SkillLevel>("basico");
  const [levelDropdownOpen, setLevelDropdownOpen] = useState(false);

  const handleSave = useCallback(() => {
    const name = customName.trim();
    if (!name) return;
    const serviceId = generateCustomServiceId();
    onEntriesChange(
      addEntry(entries, {
        categoryId,
        subcategoryId,
        serviceId,
        name,
        skillLevel: customLevel,
        isCustom: true,
      })
    );
    setCustomName("");
    setCustomLevel("basico");
    setIsAdding(false);
  }, [categoryId, subcategoryId, entries, customLevel, customName, onEntriesChange]);

  const handleCancel = useCallback(() => {
    setIsAdding(false);
    setCustomName("");
    setCustomLevel("basico");
  }, []);

  const levelLabel = SKILL_OPTIONS.find((o) => o.value === customLevel)?.label ?? "Básico";

  if (!isAdding) {
    return (
      <Pressable
        onPress={() => setIsAdding(true)}
        className="flex-row items-center gap-2 py-2.5"
      >
        <Ionicons name="add" size={18} color="#3b82f6" />
        <Text className="text-sm text-zuli-primary-500">Agregar otro servicio</Text>
      </Pressable>
    );
  }

  return (
    <View className="flex flex-col gap-2 py-2 pl-7">
      <TextInput
        value={customName}
        onChangeText={setCustomName}
        placeholder="Nombre del servicio"
        placeholderTextColor="#6b7280"
        className="w-full rounded-lg border border-zuli-border bg-zuli-surface px-4 py-2.5 text-base text-zuli-text-primary"
        autoFocus
      />
      <View className="flex-row items-center gap-2 flex-wrap">
        <Pressable
          onPress={() => setLevelDropdownOpen(true)}
          className="rounded-full pl-3 pr-8 py-2 border border-zuli-primary-500 bg-zuli-primary-50 flex-row items-center"
        >
          <Text className="text-sm font-medium text-zuli-primary-500">{levelLabel}</Text>
          <Ionicons
            name="chevron-down"
            size={16}
            color="#3b82f6"
            style={{ position: "absolute", right: 10 }}
          />
        </Pressable>
        <Modal
          visible={levelDropdownOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setLevelDropdownOpen(false)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/40 justify-center px-6"
            activeOpacity={1}
            onPress={() => setLevelDropdownOpen(false)}
          >
            <View className="bg-zuli-surface rounded-xl overflow-hidden">
              {SKILL_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  className="px-4 py-3.5 border-b border-zuli-border"
                  onPress={() => {
                    setCustomLevel(opt.value);
                    setLevelDropdownOpen(false);
                  }}
                >
                  <Text className="text-base text-zuli-text-primary">
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
        <Pressable
          onPress={handleSave}
          disabled={!customName.trim()}
          className="bg-zuli-primary-500 rounded-lg px-4 py-2.5"
          style={{ opacity: customName.trim() ? 1 : 0.5 }}
        >
          <Text className="text-sm font-medium text-white">Guardar</Text>
        </Pressable>
        <Pressable
          onPress={handleCancel}
          className="rounded-lg border border-zuli-border bg-zuli-surface px-4 py-2.5"
        >
          <Text className="text-sm font-medium text-zuli-text-primary">
            Cancelar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// --- Accordion section (one subcategory) ---
function SubcategorySection({
  category,
  subcategory,
  entries,
  onEntriesChange,
  isExpanded,
  onToggle,
}: {
  category: Category;
  subcategory: Subcategory;
  entries: ProviderServiceEntry[];
  onEntriesChange: (next: ProviderServiceEntry[]) => void;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const structureServices = subcategory.services;
  const customServices = getCustomServicesForSubcategory(
    entries,
    category.id,
    subcategory.id
  );
  const allServices: ServiceItem[] = [...structureServices, ...customServices];

  return (
    <View className="border border-zuli-border rounded-xl overflow-hidden mb-2">
      <Pressable
        onPress={onToggle}
        className="w-full flex-row items-center justify-between gap-2 px-4 py-3 bg-zuli-neutral-50"
      >
        <Text className="font-medium text-base text-zuli-text-primary">
          {subcategory.name}
        </Text>
        <View
          style={{
            transform: [{ rotate: isExpanded ? "180deg" : "0deg" }],
          }}
        >
          <Ionicons name="chevron-down" size={20} color="#6b7280" />
        </View>
      </Pressable>
      {isExpanded && (
        <View className="bg-zuli-surface px-4 pb-2">
          {allServices.map((service) => (
            <ServiceRow
              key={service.id}
              categoryId={category.id}
              subcategoryId={subcategory.id}
              service={service}
              entries={entries}
              onEntriesChange={onEntriesChange}
            />
          ))}
          <AddCustomService
            categoryId={category.id}
            subcategoryId={subcategory.id}
            entries={entries}
            onEntriesChange={onEntriesChange}
          />
        </View>
      )}
    </View>
  );
}

export default function ProviderServicesScreen() {
  const router = useRouter();
  const setSelectedServices = useProviderOnboardingStore((s) => s.setSelectedServices);
  const [entries, setEntries] = useState<ProviderServiceEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [expandedSubcategoryId, setExpandedSubcategoryId] = useState<string | null>(
    null
  );

  const filteredStructure = useMemo(
    () => filterStructureBySearch(PROVIDER_SERVICE_STRUCTURE, searchQuery),
    [searchQuery]
  );

  const selectedCategory = useMemo(
    () =>
      filteredStructure.find((c) => c.id === selectedCategoryId) ??
      filteredStructure[0] ??
      null,
    [filteredStructure, selectedCategoryId]
  );

  useEffect(() => {
    if (
      filteredStructure.length > 0 &&
      !filteredStructure.some((c) => c.id === selectedCategoryId)
    ) {
      setSelectedCategoryId(filteredStructure[0].id);
    } else if (filteredStructure.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(filteredStructure[0].id);
    }
  }, [filteredStructure, selectedCategoryId]);

  const toggleSubcategory = useCallback((subId: string) => {
    setExpandedSubcategoryId((prev) => (prev === subId ? null : subId));
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      <View className="flex-1 min-h-0">
        <View className="px-5 pt-4 shrink-0">
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            className="self-start p-1 -ml-2 w-10 h-10 justify-center items-center"
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </Pressable>

          <Text className="text-2xl font-bold text-zuli-text-primary mt-4 mb-2">
            Servicios que ofreces
          </Text>
          <Text className="text-sm text-zuli-text-muted mb-4">
            Selecciona los servicios que puedes realizar. Zuli te mostrará
            solicitudes acorde a tu perfil.
          </Text>

          <View className="relative mb-4">
            <View
              className="absolute left-3 top-0 bottom-0 justify-center z-10"
              pointerEvents="none"
            >
              <Ionicons name="search" size={20} color="#6b7280" />
            </View>
            <TextInput
              placeholder="Buscar servicios..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#6b7280"
              className="w-full rounded-xl border border-zuli-border bg-zuli-surface pl-10 pr-4 py-3 text-base text-zuli-text-primary"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 4, paddingRight: 4 }}
            className="-mx-1"
          >
            {filteredStructure.map((cat) => {
              const isActive = selectedCategoryId === cat.id;
              const iconName = CATEGORY_ICONS[cat.id];
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategoryId(cat.id)}
                  className={`flex-row items-center gap-2 rounded-full px-4 py-2.5 shrink-0 ${
                    isActive
                      ? "bg-zuli-primary-50"
                      : "bg-zuli-neutral-100"
                  }`}
                >
                  <Ionicons
                    name={iconName}
                    size={18}
                    color={isActive ? "#3b82f6" : "#6b7280"}
                  />
                  <Text
                    className={`text-sm font-medium ${
                      isActive ? "text-zuli-primary-500" : "text-zuli-text-muted"
                    }`}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView
          className="flex-1 px-5 pb-4"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {selectedCategory && (
            <View className="pt-2 gap-2">
              <View className="flex-row items-center gap-2 mb-3">
                <Ionicons
                  name={CATEGORY_ICONS[selectedCategory.id]}
                  size={18}
                  color="#111827"
                />
                <Text className="text-sm font-semibold text-zuli-text-primary">
                  {selectedCategory.name}
                </Text>
              </View>
              {selectedCategory.subcategories.map((sub) => (
                <SubcategorySection
                  key={sub.id}
                  category={selectedCategory}
                  subcategory={sub}
                  entries={entries}
                  onEntriesChange={setEntries}
                  isExpanded={expandedSubcategoryId === sub.id}
                  onToggle={() => toggleSubcategory(sub.id)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      <View className="px-5 pt-4 pb-6 bg-zuli-app">
        <Pressable
          onPress={() => {
            setSelectedServices(
              entries.map((e) => ({ id: e.serviceId, name: e.name }))
            );
            router.push("/provider-onboarding/work-zone");
          }}
          className="w-full bg-zuli-primary-500 rounded-xl py-4 items-center justify-center"
        >
          <Text className="text-base font-semibold text-white">Continuar</Text>
        </Pressable>
        <View className="w-full items-center mt-3">
          <Text className="text-xs text-zuli-text-muted">Paso 2 de 5</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
