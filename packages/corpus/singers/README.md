# Singer photographs

Install a portrait with:

```bash
scripts/add-singer-photo.sh hh-radhanath-swami ~/Downloads/portrait.jpg
```

It crops square, resizes to 512px and prints the line to add in
`packages/corpus/src/singers.ts`:

```ts
{ id: "hh-radhanath-swami", photoUrl: "/singers/hh-radhanath-swami.jpg" }
```

The `id` is the slug in the URL — visit the singer's page and read it from the address bar.
Square images, 400×400 or larger. The app crops to a circle and falls back to a monogram if the
file is missing, so a wrong path degrades quietly rather than breaking the page.

## What belongs here

Photographs you have the right to publish: an official portrait from the singer's own
organisation, something supplied by them, or an image under a licence that permits this use.
Most of these are living devotees, and a picture of someone is theirs.

## Reusing these photographs

The repository's MIT licence does not cover them. `packages/corpus/src/singers.ts` names the source of each one.
Those marked `Used with attribution` have no licence: they appear here with thanks to their source, and any of them will be taken down on request.

## What does not

Generated likenesses. A synthetic portrait published under a real person's name is a fake
photograph of that person — and for figures whose images are venerated, a plausible wrong face
does more damage than an honest blank. The monogram is the honest blank.

The same holds for the acaryas in `acaryas.ts`. Real photographs of Bhaktivinoda Thakura exist
and are well known; an invented one would be recognisably wrong to anyone who has seen them.
