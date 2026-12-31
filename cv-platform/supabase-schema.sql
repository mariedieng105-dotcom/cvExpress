-- Table des commandes payées (à exécuter dans l'éditeur SQL Supabase)
create table if not exists public.orders (
  id text primary key,                  -- identifiant généré côté client (checkout_data[custom][order_id])
  lemon_order_id text unique,           -- identifiant de commande Lemon Squeezy
  email text not null default '',
  amount integer not null default 0,    -- montant en centimes (ex. 500 = 5,00 €)
  currency text not null default 'EUR',
  plan text not null default 'pack_complet',
  paid boolean not null default false,
  status text not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Aucun accès public : les fonctions Netlify utilisent la clé service_role (serveur uniquement)
alter table public.orders enable row level security;
