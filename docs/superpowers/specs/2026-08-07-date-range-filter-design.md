# Filtre par période sur le dashboard d'avis

## Contexte

L'app parse un export Google Takeout (ZIP) et affiche la note moyenne globale calculée sur tous les avis (`src/app/page.tsx`, `src/app/actions.ts`, `src/lib/reviews.ts`, `src/lib/parse-takeout.ts`). Le besoin : permettre à l'utilisateur de choisir une plage de dates et de recalculer la moyenne uniquement sur les avis de cette période, sans re-uploader le fichier.

## Décision : filtrage client-side

Le filtrage par date se fait entièrement dans le navigateur, une fois les avis chargés. La server action ne recalcule rien lors d'un changement de plage — c'est un simple `useMemo` côté client. Ceci évite un aller-retour serveur à chaque changement de date et garde le fichier ZIP éphémère (pas besoin de le conserver côté serveur entre requêtes).

## Changements

### `src/app/actions.ts`

`ParseResult` change de forme : au lieu de renvoyer `averageRating`/`totalReviews` précalculés, la server action renvoie la liste complète des avis parsés.

```ts
export type ParseResult =
  | { ok: true; reviews: Review[] }
  | { ok: false; error: string };
```

Le calcul de moyenne globale n'est plus fait côté serveur — le client le recalcule systématiquement (y compris pour "toute la période", qui est l'état initial sans filtre).

### `src/lib/reviews.ts`

Nouvelle fonction pure :

```ts
export function filterReviewsByDateRange(
  reviews: Review[],
  from: string | null, // 'YYYY-MM-DD' ou null
  to: string | null,   // 'YYYY-MM-DD' ou null
): Review[]
```

- Bornes inclusives.
- `from`/`to` à `null` = pas de contrainte de ce côté (permet "toute la période" par défaut).
- Comparaison sur la date seule (jour), pas l'heure : `to` inclut toute la journée jusqu'à 23:59:59.
- Si `from > to`, aucun avis ne matche (résultat vide, pas une erreur) — couvert par le message dédié côté UI.

`computeAverageRating` reste inchangée, appelée sur le résultat filtré.

### `src/components/date-range-filter.tsx` (nouveau)

Composant contrôlé, deux `<input type="date">` natifs ("Du" / "Au"), style cohérent avec le reste de l'UI (Tailwind, mêmes tokens que `page.tsx`/`average-rating.tsx`). Props :

```ts
type Props = {
  from: string | null;
  to: string | null;
  onChange: (range: { from: string | null; to: string | null }) => void;
};
```

Pas de validation complexe (bornes croisées autorisées, gérées naturellement par le filtrage).

### `src/app/page.tsx`

- Après succès de `parseReviews`, garde `state.reviews` disponible.
- State local `dateFrom`/`dateTo` (`string | null`, initialisés à `null` = toute la période).
- `useMemo` : `filteredReviews = filterReviewsByDateRange(reviews, dateFrom, dateTo)`, puis `averageRating = computeAverageRating(filteredReviews)`, `totalReviews = filteredReviews.length`.
- Affiche `DateRangeFilter` dès que `reviews` est disponible (avant même de regarder si le résultat est vide).
- Rendu conditionnel du résultat :
  - `filteredReviews.length === 0` → message dédié "Aucun avis sur cette période." à la place du composant `AverageRating`.
  - Sinon → `AverageRating` avec la moyenne/total recalculés.

### `src/components/average-rating.tsx`

Inchangé.

## Tests

Tests unitaires pour `filterReviewsByDateRange` dans `src/lib/reviews.ts` (ou fichier de test associé) :
- bornes inclusives (avis pile sur `from`, pile sur `to`)
- `from` seul, `to` seul, aucune borne (retourne tout)
- `from > to` → tableau vide
- aucun avis dans la plage → tableau vide

## Hors scope

- Pas de presets de date ("7 derniers jours", etc.).
- Pas de persistance de la plage sélectionnée (state uniquement, perdu au reload).
- Pas de filtrage côté serveur / pagination — le volume d'avis d'un export Takeout reste gérable en mémoire côté client.
