import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  type Unsubscribe
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AccountRole, AccountStatus, UserAccountDoc, UserProgress } from '../types/ipas';
import { getDefaultProgress, loadUserCachedProgress, saveUserCachedProgress } from './storage';

function clampString(val: string | undefined | null, fallback: string, maxLen: number): string {
  const s = (val ?? '').trim();
  return (s || fallback).slice(0, maxLen);
}

const pendingSignupInfo = new Map<string, { displayName?: string; applicationNote?: string }>();
const inFlightEnsure = new Map<string, Promise<UserAccountDoc>>();

export function setPendingSignupInfo(
  email: string,
  info: { displayName?: string; applicationNote?: string }
): void {
  const key = email.trim().toLowerCase();
  if (key) {
    pendingSignupInfo.set(key, info);
  }
}

export function clearPendingSignupInfo(email: string): void {
  const key = email.trim().toLowerCase();
  if (key) {
    pendingSignupInfo.delete(key);
  }
}

export async function ensureUserAccountDoc(
  user: User,
  signupInfo?: { displayName?: string; applicationNote?: string }
): Promise<UserAccountDoc> {
  const existingInFlight = inFlightEnsure.get(user.uid);
  if (existingInFlight) {
    return existingInFlight;
  }

  const task = (async (): Promise<UserAccountDoc> => {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const now = new Date().toISOString();
    const normalizedEmail = (user.email ?? '').trim().toLowerCase();
    const cached = pendingSignupInfo.get(normalizedEmail);
    const effectiveInfo = {
      displayName: signupInfo?.displayName || cached?.displayName,
      applicationNote: signupInfo?.applicationNote ?? cached?.applicationNote
    };
    let shouldClearPending = false;

    try {
      if (!snap.exists()) {
        const baseName = clampString(
          effectiveInfo.displayName || user.displayName || normalizedEmail.split('@')[0],
          '中級備考學員',
          40
        );

        // If email is verified, attempt server-enforced super-admin bootstrap first;
        // Firestore Rules only permit this for the configured super-admin account.
        if (user.emailVerified) {
          const adminDoc: UserAccountDoc = {
            uid: user.uid,
            email: normalizedEmail,
            displayName: baseName,
            role: 'admin',
            status: 'approved',
            applicationNote: '系統管理員帳號',
            createdAt: now,
            updatedAt: now
          };
          try {
            await setDoc(ref, adminDoc);
            shouldClearPending = true;
            return adminDoc;
          } catch {
            // Not authorized for super-admin bootstrap; fall through to standard applicant doc
          }
        }

        const newDoc: UserAccountDoc = {
          uid: user.uid,
          email: normalizedEmail,
          displayName: baseName,
          role: 'student',
          status: 'pending',
          applicationNote: clampString(effectiveInfo.applicationNote, '', 300),
          createdAt: now,
          updatedAt: now
        };
        await setDoc(ref, newDoc);
        shouldClearPending = true;
        return newDoc;
      }

      const existing = snap.data() as UserAccountDoc;
      // Auto-promote verified super-admin if their initial doc was created before verifying email.
      // Firestore Rules reject this patch for all non-super-admin accounts.
      if (user.emailVerified && (existing.role !== 'admin' || existing.status !== 'approved')) {
        const patch = {
          role: 'admin' as AccountRole,
          status: 'approved' as AccountStatus,
          reviewedAt: now,
          reviewedBy: normalizedEmail,
          updatedAt: now
        };
        try {
          await updateDoc(ref, patch);
          shouldClearPending = true;
          return { ...existing, ...patch };
        } catch {
          // Non-super-admin verified user; keep existing document status
        }
      }

      return existing;
    } finally {
      if (shouldClearPending) {
        pendingSignupInfo.delete(normalizedEmail);
      }
      inFlightEnsure.delete(user.uid);
    }
  })();

  inFlightEnsure.set(user.uid, task);
  return task;
}

export function subscribeUserAccount(
  uid: string,
  onData: (account: UserAccountDoc | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onData(snap.exists() ? (snap.data() as UserAccountDoc) : null);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeAllUsers(
  onData: (accounts: UserAccountDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      const list = snap.docs.map((d) => d.data() as UserAccountDoc);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function reviewUserAccount(
  targetUid: string,
  nextStatus: AccountStatus,
  adminEmail: string,
  nextRole?: AccountRole
): Promise<void> {
  const now = new Date().toISOString();
  const payload: Record<string, string> = {
    status: nextStatus,
    reviewedAt: now,
    reviewedBy: adminEmail.toLowerCase().slice(0, 120),
    updatedAt: now
  };
  if (nextRole) {
    payload.role = nextRole;
  }
  await updateDoc(doc(db, 'users', targetUid), payload);
}

export async function deleteUserAccountAndProgress(targetUid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'userProgress', targetUid));
  } catch {
    // Progress doc may not exist yet
  }
  await deleteDoc(doc(db, 'users', targetUid));
}

function sanitizeProgressForFirestore(progress: UserProgress): Record<string, unknown> {
  const now = new Date().toISOString();
  // Strip any undefined fields cleanly via JSON round-trip
  const clean = JSON.parse(JSON.stringify(progress)) as UserProgress;

  const safeSession = clean.activePracticeSession
    ? {
        title: String(clean.activePracticeSession.title ?? '').slice(0, 200),
        filterLabel: String(clean.activePracticeSession.filterLabel ?? '').slice(0, 200),
        questionIds: Array.isArray(clean.activePracticeSession.questionIds)
          ? clean.activePracticeSession.questionIds.slice(0, 500)
          : [],
        currentIndex: Math.max(0, Math.round(Number(clean.activePracticeSession.currentIndex) || 0)),
        answers: clean.activePracticeSession.answers ?? {},
        updatedAt: String(clean.activePracticeSession.updatedAt || now).slice(0, 40)
      }
    : null;

  return {
    profileName: clampString(clean.profileName, '中級備考學員', 40),
    selectedTrack:
      clean.selectedTrack === 'data-analysis' ||
      clean.selectedTrack === 'machine-learning' ||
      clean.selectedTrack === 'all'
        ? clean.selectedTrack
        : 'machine-learning',
    targetExamDate: String(clean.targetExamDate ?? '').slice(0, 20),
    answeredStats: clean.answeredStats ?? {},
    bookmarks: Array.isArray(clean.bookmarks) ? clean.bookmarks.slice(0, 1000) : [],
    readGuideSubsections: Array.isArray(clean.readGuideSubsections)
      ? clean.readGuideSubsections.slice(0, 200)
      : [],
    flashcardStatus: clean.flashcardStatus ?? {},
    questProgress: clean.questProgress ?? {},
    questTotalXp: Math.max(0, Math.round(Number(clean.questTotalXp) || 0)),
    examAttempts: Array.isArray(clean.examAttempts) ? clean.examAttempts.slice(0, 60) : [],
    activePracticeSession: safeSession,
    realExamLogs: Array.isArray(clean.realExamLogs) ? clean.realExamLogs.slice(0, 100) : [],
    updatedAt: now
  };
}

export async function loadCloudProgress(uid: string, fallbackName: string): Promise<UserProgress> {
  try {
    const snap = await getDoc(doc(db, 'userProgress', uid));
    if (snap.exists()) {
      const data = snap.data() as Partial<UserProgress>;
      const defaults = getDefaultProgress(fallbackName);
      const merged: UserProgress = {
        ...defaults,
        ...data,
        profileName: clampString(data.profileName, fallbackName, 40),
        answeredStats: data.answeredStats ?? {},
        bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
        readGuideSubsections: Array.isArray(data.readGuideSubsections)
          ? data.readGuideSubsections
          : [],
        flashcardStatus: data.flashcardStatus ?? {},
        questProgress: data.questProgress ?? {},
        questTotalXp: Math.max(0, Math.round(Number(data.questTotalXp) || 0)),
        examAttempts: Array.isArray(data.examAttempts) ? data.examAttempts : [],
        realExamLogs: Array.isArray(data.realExamLogs) ? data.realExamLogs : [],
        activePracticeSession: data.activePracticeSession ?? null
      };
      saveUserCachedProgress(uid, merged);
      return merged;
    }
  } catch {
    // Fall back to per-UID local cache if offline
  }
  return loadUserCachedProgress(uid, fallbackName);
}

export async function saveCloudProgress(
  uid: string,
  progress: UserProgress,
  summary: { totalAnswered: number; overallReadiness: number; examCount: number }
): Promise<void> {
  saveUserCachedProgress(uid, progress);
  const payload = sanitizeProgressForFirestore(progress);
  const now = payload.updatedAt as string;

  await setDoc(doc(db, 'userProgress', uid), payload);
  await updateDoc(doc(db, 'users', uid), {
    displayName: clampString(progress.profileName, '中級備考學員', 40),
    updatedAt: now,
    totalAnswered: Math.max(0, Math.round(summary.totalAnswered)),
    overallReadiness: Math.min(100, Math.max(0, Math.round(summary.overallReadiness))),
    examCount: Math.max(0, Math.round(summary.examCount)),
    lastActiveAt: now
  });
}
