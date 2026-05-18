import time
import requests
import os
import json
import psutil

SERVER_URL = "http://127.0.0.1:8000/tab-command"

print("🤖 SysMind Agent Started (SAFE MODE)")

# ---------------- SAFETY LIST ----------------
ALLOWED_APPS = ["chrome", "notepad", "calculator", "code", "explorer"]


def close_app(target):

    if target not in ALLOWED_APPS:
        print("⚠️ Blocked unsafe app:", target)
        return

    print(f"⚡ Closing {target}")
    os.system(f"taskkill /f /im {target}.exe")


def open_app(target):

    if target not in ALLOWED_APPS:
        print("⚠️ Blocked unsafe app:", target)
        return

    print(f"⚡ Opening {target}")
    os.system(f"start {target}")


# ---------------- SMART SYSTEM SCANNER ----------------
def scan_system():

    heavy_processes = []

    for proc in psutil.process_iter(['name', 'cpu_percent', 'memory_percent']):
        try:
            if proc.info['cpu_percent'] > 20:
                heavy_processes.append(proc.info['name'])
        except:
            continue

    return heavy_processes


# ---------------- EXECUTOR ----------------
def execute_command(cmd):

    action = cmd.get("action")
    target = cmd.get("target")

    # ---------------- CLOSE APP ----------------
    if action == "close_app":
        close_app(target)

    # ---------------- OPEN APP ----------------
    elif action == "open_app":
        open_app(target)

    # ---------------- OPTIMIZE SYSTEM (SAFE) ----------------
    elif action == "optimize_system":

        heavy = scan_system()

        print("🧠 System Analysis:")
        print("Heavy processes:", heavy)

        print("💡 Suggestion: Close heavy apps manually or approve next command")

    # ---------------- SUGGEST CLEANUP ----------------
    elif action == "suggest_cleanup":

        heavy = scan_system()

        print("⚡ AI Suggestion:")
        print("These apps are heavy:", heavy)
        print("Do you want to close them? (send command)")

    else:
        print("⚠️ Unknown command")


# ---------------- MAIN LOOP ----------------
# ---------------- MAIN LOOP ----------------
while True:

    try:

        res = requests.get(SERVER_URL)
        data = res.json()

        # only run desktop app commands
        if "action" in data:

            print("\n📩 Command received:", data)

            execute_command(data)

    except Exception as e:
        print("❌ Server error:", e)

    time.sleep(2)