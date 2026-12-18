
# --- Frontend (React + Vite), added by cardano-starter ---
build-frontend:
    @echo '{{BOLD + CYAN}}▶ frontend · building · React + Vite{{NORMAL}}'
    @just -f frontend/Justfile build

test-frontend:
    @echo '{{BOLD + CYAN}}▶ frontend · testing · Vitest{{NORMAL}}'
    @just -f frontend/Justfile test

# Start the web app at http://localhost:5173 (long-running: Ctrl-C to stop).
frontend:
    @just -f frontend/Justfile dev
