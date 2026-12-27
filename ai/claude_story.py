"""Write a fresh StoryNest story with Claude, in the shape the book renderer expects.

    python3 ai/claude_story.py order.json story.json            # calls the Claude API
    python3 ai/claude_story.py order.json story.json --dry-run  # prints the request only

Credentials: `ant auth login` or set ANTHROPIC_API_KEY (needs `pip install anthropic`).
Exit code 0 = story.json written; 3 = no usable story (refusal, schema failure, checks
failed), in which case the caller renders the built-in template story instead.

Only the brief from engine.js storyBrief() is sent: first name, pronoun, language,
interests, the dedication line and the fixed scene plan. Nothing else about the child.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL = "claude-opus-5-6"  # needs 30-day data retention on the account; under ZDR use claude-opus-5-5

SCENES = ["home", "emptysky", "squirrel", "setout", "trial:space", "trial:animals", "trial:cricket",
          "trial:music", "trial:drawing", "trial:building", "hilltop", "together", "rise", "goodnight"]

SYSTEM = """You write StoryNest picture books: warm bedtime stories for children aged 3 to 8 in India.
The book is "<name> and the Lost Moon". Fixed cast: the child (the hero), Chinni (a small Indian palm
squirrel with three stripes, she/her) and Chanda Mama (the kind moon, he/him), who fell asleep behind
the far hills and lost his way home. One illustration already exists for each scene id, so every page
must describe what its scene shows:
- home: the child waves goodnight to the moon outside a little house by a neem tree
- emptysky: the sky is empty, no moon, the stars whisper
- squirrel: Chinni taps at the window and asks for help
- setout: the child sets off with a lantern, Chinni on their shoulder
- trial:space: crossroads; the child reads the stars, which light the way like lamps
- trial:animals: wide river; a gentle elephant carries them across
- trial:cricket: owls' ball stuck in a tree; one perfect bowler's throw brings it down
- trial:music: dark forest; the child's song wakes fireflies that light it gold
- trial:drawing: deep valley; a chalk bridge drawn on the air becomes real
- trial:building: rock wall; the child builds a little lift of sticks and string
- hilltop: the pale, sleepy moon curled in the grass on the last hill
- together: the child holds the moon's hand; small steps, all three rise
- rise: the moon back in the sky, writing the child's name in silver stars
- goodnight: the child in bed, the moon smiling through the window

Rules:
- Write natively in the requested language (not a translation), with simple words a parent can read aloud.
- Use the child's first name exactly as given, in that script, and the given pronoun with correct grammar.
- 35 to 70 words per page. Gentle and safe: no danger, injury, fear that lasts, villains, brands or
  characters from other books, films or games.
- The two trial pages show the child's own interests solving the problem.
- Never invent other personal details: no surname, age, school, city, family names, or appearance beyond the art.
- title is the cover title; dedication is one short line for the first page, using dedication_from if given.
Return only the JSON object."""


def brief_for(order_path: Path) -> dict:
    js = ("const S=require(process.argv[1]);const o=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));"
          "const n=S.normalise(o);const e=S.validate(n);"
          "process.stdout.write(JSON.stringify({errors:e,brief:S.storyBrief(n)}))")
    out = subprocess.run(["node", "-e", js, str(ROOT / "web" / "engine.js"), str(order_path)],
                         check=True, capture_output=True, text=True).stdout
    data = json.loads(out)
    if data["errors"]:
        raise SystemExit(f"order is not valid: {data['errors']}")
    return data["brief"]


def schema_for(plan: list) -> dict:
    return {
        "type": "object",
        "properties": {
            "title": {"type": "string"},
            "dedication": {"type": "string"},
            "pages": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {"scene": {"type": "string", "enum": SCENES}, "text": {"type": "string"}},
                    "required": ["scene", "text"],
                    "additionalProperties": False,
                },
            },
        },
        "required": ["title", "dedication", "pages"],
        "additionalProperties": False,
    }


def check_story(story: dict, brief: dict) -> list:
    """Our own checks on top of the schema. Any problem means: use the template story."""
    problems = []
    name = brief["child_first_name"]
    if [p["scene"] for p in story["pages"]] != brief["scene_plan"]:
        problems.append("scenes are not in the planned order")
    if name not in story["title"]:
        problems.append("title does not use the child's name")
    for i, p in enumerate(story["pages"], 1):
        words = len(p["text"].split())
        if not 15 <= words <= 110:
            problems.append(f"page {i} has {words} words")
        if re.search(r"https?://|www\.|@|\d{4,}", p["text"]):
            problems.append(f"page {i} contains a link, address or long number")
    if not any(name in p["text"] for p in story["pages"]):
        problems.append("the child's name never appears in the story")
    return problems


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    order_path, out_path = Path(sys.argv[1]), Path(sys.argv[2])
    brief = brief_for(order_path)
    request = dict(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium", "format": {"type": "json_schema", "schema": schema_for(brief["scene_plan"])}},
        system=SYSTEM,
        messages=[{"role": "user", "content": json.dumps(brief, ensure_ascii=False, indent=2)}],
    )
    if "--dry-run" in sys.argv:
        print(json.dumps(request, ensure_ascii=False, indent=2))
        return 0

    import anthropic  # imported here so --dry-run works without the SDK

    client = anthropic.Anthropic()
    try:
        response = client.beta.messages.create(**request)
    except anthropic.RateLimitError as e:
        print("rate limited, try again later:", e, file=sys.stderr)
        return 3
    except anthropic.APIStatusError as e:
        print(f"API error {e.status_code}:", e.message, file=sys.stderr)
        return 3
    except anthropic.APIConnectionError as e:
        print("could not reach the API:", e, file=sys.stderr)
        return 3

    if response.stop_reason != "end_turn":  # refusal, max_tokens, schema_enforcement_failed
        print("no usable story, stop_reason:", response.stop_reason, file=sys.stderr)
        return 3
    text = next(b.text for b in reversed(response.content) if b.type == "text")
    try:
        story = json.loads(text)
    except json.JSONDecodeError:
        print("story was not valid JSON", file=sys.stderr)
        return 3
    problems = check_story(story, brief)
    if problems:
        print("story failed checks:", "; ".join(problems), file=sys.stderr)
        return 3
    out_path.write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", out_path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
