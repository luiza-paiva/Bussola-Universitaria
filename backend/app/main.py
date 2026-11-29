from fastapi import FastAPI

app = FastAPI(title="Bússola Universitária")


@app.get("/health")
def health():
    return {"status": "ok"}