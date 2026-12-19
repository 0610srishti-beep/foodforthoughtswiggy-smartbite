"""Backward-compatible loader. The catalog lives in src/data/catalog.json."""
from app.catalog import load_items

SEED_MENU = load_items()
