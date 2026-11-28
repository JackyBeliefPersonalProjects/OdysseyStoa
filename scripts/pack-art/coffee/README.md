Demo illustrations for the coffee pack (`public/packs/coffee/*.jpg`).

    cd scripts/pack-art/coffee
    python3 gen.py          # writes the SVGs
    node render.cjs         # renders them to JPEG with Playwright
    cp *.jpg ../../../public/packs/coffee/

Replace them with a real shop's photos when setting up a client.
