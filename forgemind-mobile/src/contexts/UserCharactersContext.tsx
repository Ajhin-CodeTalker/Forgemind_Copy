/**
 * User Characters Context
 * 
 * Manages characters that users want to cosplay.
 * Stores locally in AsyncStorage per user.
 * 
 * DESIGN:
 * - Primary: Local AsyncStorage (offline-first)
 * - Future: Sync with server API
 * - Per-user storage key: @forgemind:characters:{email}
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from './UserContext';
import type {
  UserCharacter,
  NewUserCharacterInput,
  UpdateUserCharacterInput,
} from '../types/user-character';

const STORAGE_KEY_PREFIX = '@forgemind:characters:';

interface UserCharactersContextValue {
  characters: UserCharacter[];
  isLoaded: boolean;
  loadError: string | null;
  reloadCharacters: () => void;
  addCharacter: (input: NewUserCharacterInput) => Promise<UserCharacter>;
  updateCharacter: (id: string, input: UpdateUserCharacterInput) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  getCharacterById: (id: string) => UserCharacter | undefined;
}

const UserCharactersContext = createContext<UserCharactersContextValue | undefined>(undefined);

const nowIso = () => new Date().toISOString();
const generateId = () => `char-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

interface CharacterSession {
  key: string | null;
  revision: number;
  characters: UserCharacter[];
  ready: boolean;
}

export const UserCharactersProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useUser();
  const storageKey = user?.email ? `${STORAGE_KEY_PREFIX}${user.email}` : null;
  const [revision, setRevision] = useState(0);
  const sessionRef = useRef<CharacterSession | null>(null);
  const writes = useRef<Promise<void>>(Promise.resolve());
  const mounted = useRef(true);
  if (sessionRef.current?.key !== storageKey || sessionRef.current.revision !== revision) {
    sessionRef.current = { key: storageKey, revision, characters: [], ready: false };
  }
  const session = sessionRef.current;
  const [view, setView] = useState<{
    session: CharacterSession; characters: UserCharacter[]; isLoaded: boolean; loadError: string | null;
  }>({ session, characters: [], isLoaded: false, loadError: null });
  // Hide the previous account synchronously, before the loading effect runs.
  const characters = view.session === session ? view.characters : [];
  const isLoaded = view.session === session && view.isLoaded;
  const loadError = view.session === session ? view.loadError : null;
  const reloadCharacters = useCallback(() => setRevision(value => value + 1), []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // Load characters from storage
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        // An old account's in-flight write must settle before that account is read again.
        await writes.current;
        if (cancelled || sessionRef.current !== session) return;
        const stored = session.key ? await AsyncStorage.getItem(session.key) : null;
        const parsed: unknown = stored === null ? [] : JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new Error('Invalid character records');
        if (cancelled || sessionRef.current !== session) return;
        session.characters = parsed as UserCharacter[];
        session.ready = true;
        setView({ session, characters: session.characters, isLoaded: true, loadError: null });
      } catch (error) {
        if (!cancelled && sessionRef.current === session) {
          // Never replace unreadable records with an apparently empty, writable list.
          session.ready = false;
          setView({ session, characters: [], isLoaded: true,
            loadError: 'Characters could not be loaded. Retry before adding or changing characters.' });
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [session]);

  // Serialize mutations and bind each callback to the account that rendered it.
  const mutate = useCallback((change: (current: UserCharacter[]) => UserCharacter[]) => {
    const assertCurrent = () => {
      if (!mounted.current || sessionRef.current !== session) throw new Error('Account changed. Return to your character list before saving.');
      if (!session.key) throw new Error('Sign in before saving a character.');
      if (!session.ready) throw new Error('Characters are not loaded. Retry loading before saving.');
    };
    const result = writes.current.then(async () => {
      assertCurrent();
      const next = change(session.characters);
      try {
        await AsyncStorage.setItem(session.key!, JSON.stringify(next));
      } catch {
        throw new Error('Character could not be saved on this device. Retry before changing the project.');
      }
      session.characters = next;
      assertCurrent();
      setView({ session, characters: next, isLoaded: true, loadError: null });
    });
    writes.current = result.catch(() => {});
    return result;
  }, [session]);

  // Add new character
  const addCharacter = useCallback(
    async (input: NewUserCharacterInput): Promise<UserCharacter> => {
      if (!user?.email) {
        throw new Error('User not logged in');
      }

      const newCharacter: UserCharacter = {
        id: generateId(),
        ...input,
        user_id: user.email,
        created_at: nowIso(),
        updated_at: nowIso(),
      };

      await mutate(current => [...current, newCharacter]);
      return newCharacter;
    },
    [user, mutate]
  );

  // Update existing character
  const updateCharacter = useCallback(
    async (id: string, input: UpdateUserCharacterInput): Promise<void> => {
      await mutate(current => {
        const index = current.findIndex(c => c.id === id);
        if (index === -1) {
          throw new Error(`Character not found: ${id}`);
        }

        const updated = [...current];
        updated[index] = {
          ...updated[index],
          ...input,
          id: current[index].id,
          user_id: current[index].user_id,
          updated_at: nowIso(),
        };

        return updated;
      });
    },
    [mutate]
  );

  // Delete character
  const deleteCharacter = useCallback(
    async (id: string): Promise<void> => {
      await mutate(current => current.filter(c => c.id !== id));
    },
    [mutate]
  );

  // Get character by ID
  const getCharacterById = useCallback(
    (id: string): UserCharacter | undefined => {
      return characters.find(c => c.id === id);
    },
    [characters]
  );

  return (
    <UserCharactersContext.Provider
      value={{
        characters,
        isLoaded,
        loadError,
        reloadCharacters,
        addCharacter,
        updateCharacter,
        deleteCharacter,
        getCharacterById,
      }}
    >
      {children}
    </UserCharactersContext.Provider>
  );
};

/**
 * Hook to access user characters
 */
export function useUserCharacters(): UserCharactersContextValue {
  const context = useContext(UserCharactersContext);
  if (!context) {
    throw new Error('useUserCharacters must be used within UserCharactersProvider');
  }
  return context;
}
