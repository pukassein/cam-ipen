import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { camService } from '../services/camService';
import type { AccountRole, DynamicDatabaseState, EquipmentOperationalStatus, Profile } from '../types/database';
import { supabase } from '../lib/supabase';
import { authService } from '../services/authService';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

interface AppContextValue {
  db: DynamicDatabaseState | null;
  loading: boolean;
  currentUser: Profile | null;
  activeRole: AccountRole | 'public';
  refreshDb: () => Promise<void>;
  getEquipmentStatusRecord: (equipmentId: string) => EquipmentOperationalStatus;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  confirmOptions: ConfirmOptions | null;
  openConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DynamicDatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [authenticatedProfile, setAuthenticatedProfile] = useState<Profile | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);

  const refreshDb = useCallback(async () => {
    const state = await camService.getState();
    setDb(state);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshDb();
  }, [refreshDb]);

  useEffect(() => {
    if (!supabase) return;
    const authClient = supabase;
    let active = true;
    const loadProfile = async (userId?: string) => {
      if (!userId) {
        if (active) {
          setAuthenticatedProfile(null);
          await refreshDb();
        }
        return;
      }
      try {
        const data = await authService.getOrCreateProfile(userId);
        if (active && data) {
          setAuthenticatedProfile(data as Profile);
          await refreshDb();
        }
      } catch {
        if (active) setAuthenticatedProfile(null);
      }
    };
    authClient.auth.getSession().then(({ data }) => loadProfile(data.session?.user.id));
    const { data: listener } = authClient.auth.onAuthStateChange((_event, session) => {
      loadProfile(session?.user.id);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshDb]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getEquipmentStatusRecord = useCallback(
    (equipmentId: string): EquipmentOperationalStatus => {
      const found = db?.equipment_status.find((s) => s.equipment_id === equipmentId);
      return (
        found || {
          equipment_id: equipmentId,
          status: 'Disponível',
          updated_at: new Date().toISOString(),
        }
      );
    },
    [db]
  );

  const currentUser = authenticatedProfile;
  const activeRole: AccountRole | 'public' = currentUser ? currentUser.role : 'public';

  return (
    <AppContext.Provider
      value={{
        db,
        loading,
        currentUser,
        activeRole,
        refreshDb,
        getEquipmentStatusRecord,
        toasts,
        addToast,
        dismissToast,
        confirmOptions,
        openConfirm: setConfirmOptions,
        closeConfirm: () => setConfirmOptions(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider.');
  return ctx;
}
