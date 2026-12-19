import json
from pathlib import Path

_PATH = Path(__file__).resolve().parents[2] / "src" / "data" / "catalog.json"


def load_catalog() -> dict:
    with _PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def load_items() -> list[dict]:
    return load_catalog()["items"]


def load_offers() -> list[dict]:
    return load_catalog()["offers"]
