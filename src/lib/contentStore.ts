import fs from "fs/promises";
import path from "path";
import contentData from "../../data/content.json";
import { ContactSettings, ProjectItem, ServiceItem } from "@/types";
import { DEFAULT_CONTACT } from "./siteConfig";

export interface ContentStoreData {
  projects: {
    en: ProjectItem[];
    ar: ProjectItem[];
  };
  services: {
    en: ServiceItem[];
    ar: ServiceItem[];
  };
  contact: ContactSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "content.json");

// Type for the imported JSON seed data
interface SeedData {
  projects: {
    en: ProjectItem[];
    ar: ProjectItem[];
  };
  services: {
    en: ServiceItem[];
    ar: ServiceItem[];
  };
  contact?: Partial<ContactSettings>;
}

const seedData: SeedData = contentData as unknown as SeedData;

/**
 * Ensure the contact section exists even for old content.json files
 * (which were saved before contact settings were introduced).
 */
function normalizeContact(
  data: { contact?: Partial<ContactSettings> } | null | undefined
): ContactSettings {
  const contact = {
    ...DEFAULT_CONTACT,
    ...(data?.contact || {}),
  };

  // Older builds could have saved example numbers; never publish them.
  if (String(contact.phone || "").replace(/\D/g, "") === "966500000000") {
    contact.phone = "";
  }
  if (String(contact.whatsappNumber || "").replace(/\D/g, "") === "966500000000") {
    contact.whatsappNumber = "";
  }
  return contact;
}

export async function getDynamicContent(): Promise<ContentStoreData> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });

    try {
      const fileData = await fs.readFile(DATA_FILE, "utf-8");
      const parsed: ContentStoreData = JSON.parse(fileData);

      // Ensure structure is valid
      if (parsed.projects?.en && parsed.projects?.ar && parsed.services?.en && parsed.services?.ar) {
        return {
          ...parsed,
          contact: normalizeContact(parsed),
        };
      }
    } catch {
      // File doesn't exist or is invalid, will initialize with seed
    }

    // Default Seed from imported content.json
    const initialData: ContentStoreData = {
      projects: {
        en: seedData.projects.en,
        ar: seedData.projects.ar,
      },
      services: {
        en: seedData.services.en,
        ar: seedData.services.ar,
      },
      contact: normalizeContact({ contact: seedData.contact }),
    };

    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2), "utf-8");
    return initialData;
  } catch (error) {
    console.error("Error accessing dynamic content store:", error);
    // Fallback to static data
    return {
      projects: {
        en: seedData.projects.en,
        ar: seedData.projects.ar,
      },
      services: {
        en: seedData.services.en,
        ar: seedData.services.ar,
      },
      contact: normalizeContact({ contact: seedData.contact }),
    };
  }
}

export async function saveDynamicContent(data: ContentStoreData): Promise<boolean> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(
        {
          ...data,
          contact: normalizeContact(data),
        },
        null,
        2
      ),
      "utf-8"
    );
    return true;
  } catch (error) {
    console.error("Error saving dynamic content store:", error);
    return false;
  }
}
