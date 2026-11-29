The shipped coffee pack images (`public/packs/coffee/*.jpg`) are AI-generated product photos.

Save the 23 original PNGs in `incoming-photos/` using the same basenames, then run
from the repository root:

    node scripts/pack-art/coffee/photos.mjs

This centre-crops heroes to 1600×1000 and products to 1200×900, strips metadata,
and writes progressive JPEGs at quality 82 (76 if above 250 KB). All inputs must
be present before any shipped image is replaced. Raw inputs are ignored by Git.

The old illustration generator below is retained only as a fallback. Running it
and copying its output will overwrite the photos.

    cd scripts/pack-art/coffee
    python3 gen.py          # writes the SVGs
    node render.cjs         # renders them to JPEG with Playwright
    cp *.jpg ../../../public/packs/coffee/

Replace the demo photos with a real shop's photos when setting up a client.
