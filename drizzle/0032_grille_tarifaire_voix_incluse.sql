-- 0032 — Grille tarifaire « voix incluse partout » (doctrine 6 déc 2026)
--
-- Bascule stratégique : TTS Kokoro self-hosted sur Bridge Workstation
-- Ataraxis → coût marginal ~0 €. Suppression des tiers « Text Only »
-- payants (le client peut désactiver la voix depuis son dashboard
-- s'il n'en veut pas, mais elle est incluse gratuitement dans tous
-- les plans).
--
-- Nouvelle grille à 2 formules + 2 packs à venir :
--   - standard-500   (79 €/mois, 500 conv/mois)
--   - standard-1500  (129 €/mois, 1500 conv/mois)
--   - pack-web-500   (149 €/mois, Prochainement)
--   - pack-web-1500  (229 €/mois, Prochainement)
--
-- Les anciens slugs (text-s, text-l, premium-s, premium-l,
-- pack-web-s, pack-web-l) restent dans l'enum pour rétrocompat
-- des rows subscription historiques (pas de DROP VALUE qui est
-- destructif et interdit en l'état actuel de PostgreSQL).

ALTER TYPE plan_abonnement ADD VALUE IF NOT EXISTS 'standard-500';
ALTER TYPE plan_abonnement ADD VALUE IF NOT EXISTS 'standard-1500';
ALTER TYPE plan_abonnement ADD VALUE IF NOT EXISTS 'pack-web-500';
ALTER TYPE plan_abonnement ADD VALUE IF NOT EXISTS 'pack-web-1500';
