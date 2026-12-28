import json
from pathlib import Path

from main import app

text = json.dumps(app.openapi(), indent=2) + "\n"
Path(__file__).with_name("openapi.json").write_text(text, encoding="utf-8", newline="\n")