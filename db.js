// db.js — Connexion Supabase
// =====================================================
// CONFIGURATION (2 min) :
// 1. Crée un compte gratuit sur https://supabase.com
// 2. Crée un nouveau projet (choisis une région Europe)
// 3. Project Settings → API → copie les valeurs ci-dessous
// 4. Dans l'éditeur SQL Supabase, exécute le fichier supabase-setup.sql
// =====================================================

const DB_CONFIG = {
  url: 'https://TON_PROJET.supabase.co',  // ← remplacer
  key: 'sb_publishable_14sIj8n6lYP13DOt4RYPBA_qfTTEy1H'                     // ← remplacer
};

let _client = null;

function isConfigured() {
  return !DB_CONFIG.url.includes('TON_PROJET');
}

async function getClient() {
  if (_client) return _client;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  _client = createClient(DB_CONFIG.url, DB_CONFIG.key);
  return _client;
}

// Sauvegarde une séance terminée
// Exemple: DB.saveSession({ date: '2025-04-23', type: 'Endurance', duration: 60, rpe: 3 })
async function saveSession({ date, type, duration, rpe, notes = '' }) {
  if (!isConfigured()) { console.warn('DB non configurée — voir db.js'); return null; }
  const db = await getClient();
  const { data, error } = await db.from('sessions').insert({ date, type, duration, rpe, notes });
  if (error) console.error('Erreur séance:', error);
  return data;
}

// Récupère l'historique des séances
async function getSessions(limit = 30) {
  if (!isConfigured()) return [];
  const db = await getClient();
  const { data, error } = await db
    .from('sessions')
    .select('*')
    .order('date', { ascending: false })
    .limit(limit);
  if (error) console.error('Erreur chargement:', error);
  return data ?? [];
}

// Sauvegarde / met à jour le profil utilisateur
async function saveProfile(profile) {
  if (!isConfigured()) return null;
  const db = await getClient();
  const { data, error } = await db.from('profiles').upsert({ id: 1, ...profile });
  if (error) console.error('Erreur profil:', error);
  return data;
}

// Récupère le profil utilisateur
async function getProfile() {
  if (!isConfigured()) return null;
  const db = await getClient();
  const { data, error } = await db.from('profiles').select('*').eq('id', 1).maybeSingle();
  if (error) console.error('Erreur profil:', error);
  return data;
}

window.DB = { saveSession, getSessions, saveProfile, getProfile, isConfigured };
