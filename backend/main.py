from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import psutil
from groq import Groq
import os

app = FastAPI()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- GLOBAL STATE ----------------
tabs_data = []
tab_command = {}


# ---------------- SYSTEM ----------------
@app.get("/system")
def system():
    return {
        "cpu": psutil.cpu_percent(interval=1),
        "ram": psutil.virtual_memory().percent
    }


# ---------------- PROCESS SCANNER ----------------
@app.get("/processes")
def processes():

    process_list = []

    for proc in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_percent']):
        try:
            process_list.append({
                "name": proc.info['name'],
                "cpu": proc.info['cpu_percent'],
                "ram": round(proc.info['memory_percent'], 2)
            })
        except:
            continue

    process_list = sorted(
        process_list,
        key=lambda x: x["cpu"],
        reverse=True
    )[:5]

    return {"top_processes": process_list}


# ---------------- RECEIVE TABS ----------------
@app.post("/tabs")
async def receive_tabs(request: Request):

    global tabs_data

    try:
        tabs_data = await request.json()

        if not isinstance(tabs_data, list):
            tabs_data = []

        print("📡 Tabs received:", len(tabs_data))
        return {"status": "ok"}

    except Exception as e:
        print("❌ Tab receive error:", e)
        tabs_data = []
        return {"status": "error"}


# ---------------- GET TABS ----------------
@app.get("/tabs")
def get_tabs():
    return tabs_data


# ---------------- TAB COMMAND ----------------
@app.get("/tab-command")
def get_tab_command():
    return tab_command


# ---------------- TAB MATCHER ----------------
def find_matching_tabs(query: str):
    query = query.lower()
    matches = []

    for tab in tabs_data:

        title = (tab.get("title") or "").lower()
        url = (tab.get("url") or "").lower()

        if query in title or query in url:
            matches.append(tab)

    return matches


# ---------------- CHAT ----------------
@app.post("/chat")
def chat(data: dict):

    user_msg = data.get("message", "").lower()

    # safety check
    if not tabs_data:
        return {
            "reply": "⚠️ I cannot detect any open tabs. Please ensure the extension is running and sending tab data."
        }

    matched_tabs = find_matching_tabs(user_msg)

    heavy_tabs = []
    unused_tabs = []

    for tab in tabs_data:

        title = (tab.get("title") or "").lower()
        url = tab.get("url") or ""
        inactive = tab.get("inactive_seconds", 0)

        if "localhost" in url or "127.0.0.1" in url:
            continue

        # unused tabs
        if inactive > 300:
            unused_tabs.append(tab)

        # distraction tabs
        if any(x in title for x in [
            "youtube", "instagram", "facebook",
            "twitter", "reels", "shorts", "tiktok"
        ]):
            heavy_tabs.append(tab)

    analysis = {
        "total_tabs": len(tabs_data),
        "matched_tabs": matched_tabs,
        "heavy_tabs": heavy_tabs,
        "unused_tabs": unused_tabs
    }

    messages = [
        {
            "role": "system",
            "content": f"""
You are SysMind AI — a smart browser tab assistant.

You control and analyze browser tabs.

CURRENT TAB STATE:
{analysis}

RULES:
- matched_tabs = user requested tabs
- ALWAYS use tab.id when closing tabs
- NEVER close localhost tabs
- unused_tabs = inactive > 5 minutes
- heavy_tabs = distraction tabs

BEHAVIOR:
- If user refers to a tab by name, use matched_tabs
- If matched_tabs is empty, ask clarification

OUTPUT FORMAT (ONLY IF ACTION REQUIRED):

{{
  "action": "close_tabs",
  "tab_ids": [1,2]
}}

Otherwise respond normally with insights.
"""
        },
        {
            "role": "user",
            "content": user_msg
        }
    ]

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages
    )

    reply = response.choices[0].message.content.strip()

    return {"reply": reply}

    print("🔥 RAW AI RESPONSE:", reply)
    print("📦 FINAL RESPONSE TO FRONTEND:", {"reply": reply})



# ---------------- STORE COMMAND ----------------
@app.post("/set-command")
def set_command(data: dict):

    global tab_command

    tab_command = data

    print("📦 Stored command:", tab_command)

    return {"status": "stored"}
