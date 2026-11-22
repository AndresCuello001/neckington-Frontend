import { useCallback, useEffect, useState } from "react";
import type { Contact } from "../contactTypes.ts";
import {
  getContacts,
  getRecentContacts,
} from "../../../services/contactsApi.ts";

type State = { error: Error | null; isLoading: boolean; items: Contact[] };
const initialState: State = {
  error: null,
  isLoading: false,
  items: [],
};

function newestContactsFirst(contacts: Contact[]) {
  return [...contacts].sort((first, second) => second.id - first.id);
}

const previewContacts: Contact[] = [
  { id: 1, firstName: "Ana", lastName: "Pérez" },
  { id: 2, firstName: "Luis", lastName: "Gómez" },
];

export default function useContacts(preview = false) {
  const [directory, setDirectory] = useState<State>(initialState);
  const [recent, setRecent] = useState<State>(initialState);

  const loadDirectory = useCallback(async () => {
    if (preview) {
      setDirectory({ error: null, isLoading: false, items: previewContacts });
      return;
    }
    setDirectory((current) => ({ ...current, error: null, isLoading: true }));

    try {
      const contacts = await getContacts();
      setDirectory({
        error: null,
        isLoading: false,
        items: newestContactsFirst(contacts),
      });
    } catch (error) {
      setDirectory({
        error:
          error instanceof Error
            ? error
            : new Error("Error al cargar contactos."),
        isLoading: false,
        items: [],
      });
    }
  }, [preview]);

  const loadRecent = useCallback(async () => {
    if (preview) {
      setRecent({ error: null, isLoading: false, items: previewContacts });
      return;
    }
    setRecent((current) => ({ ...current, error: null, isLoading: true }));

    try {
      const contacts = await getRecentContacts(5);
      setRecent({
        error: null,
        isLoading: false,
        items: contacts,
      });
    } catch (error) {
      setRecent({
        error:
          error instanceof Error
            ? error
            : new Error("Error al cargar contactos."),
        isLoading: false,
        items: [],
      });
    }
  }, [preview]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  return { directory, loadDirectory, loadRecent, recent };
}
