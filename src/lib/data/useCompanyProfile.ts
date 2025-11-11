// src/lib/data/useCompanyProfile.ts
import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { firebaseDb } from '../firebase';
import type { CompanyProfile } from './types';

const COMPANY_PROFILE_DOC_ID = 'default';

export function useCompanyProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const docRef = doc(firebaseDb, 'companyProfile', COMPANY_PROFILE_DOC_ID);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            id: docSnap.id,
            name: data.name ?? 'FleetName Inc.',
            logoUrl: data.logoUrl ?? '',
            industry: data.industry ?? '',
            address: data.address ?? '',
            phone: data.phone ?? '',
            email: data.email ?? '',
            website: data.website ?? '',
            updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
            updatedBy: data.updatedBy ?? '',
          });
        } else {
          // Create default profile
          const defaultProfile: Omit<CompanyProfile, 'id'> = {
            name: 'FleetName Inc.',
            logoUrl: '',
            industry: '',
            address: '',
            phone: '',
            email: '',
            website: '',
            updatedAt: new Date().toISOString(),
            updatedBy: userId,
          };
          await setDoc(docRef, {
            ...defaultProfile,
            updatedAt: serverTimestamp(),
          });
          setProfile({ id: COMPANY_PROFILE_DOC_ID, ...defaultProfile });
        }
      } catch (err) {
        console.error('Failed to fetch company profile:', err);
        setError('Failed to load company profile');
      } finally {
        setLoading(false);
      }
    };

    void fetchProfile();
  }, [userId]);

  const updateProfile = async (updates: Partial<CompanyProfile>) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const docRef = doc(firebaseDb, 'companyProfile', COMPANY_PROFILE_DOC_ID);
      await setDoc(
        docRef,
        {
          ...updates,
          updatedAt: serverTimestamp(),
          updatedBy: userId,
        },
        { merge: true }
      );

      // Update local state
      setProfile((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          ...updates,
          updatedAt: new Date().toISOString(),
          updatedBy: userId,
        };
      });
    } catch (err) {
      console.error('Failed to update company profile:', err);
      throw new Error('Failed to save company profile');
    }
  };

  return { profile, loading, error, updateProfile };
}

