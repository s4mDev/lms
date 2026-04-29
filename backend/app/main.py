from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, SessionLocal
from app.database import Base  # noqa: F401 — triggers model registration
from app.models import models  # noqa: F401
from app.api import auth, users, groups, courses, lessons, grades, announcements, materials
from app.services.seed import seed_database

app = FastAPI(title="MTUCI V2 LMS", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(groups.router)
app.include_router(courses.router)
app.include_router(lessons.router)
app.include_router(grades.router)
app.include_router(announcements.router)
app.include_router(materials.router)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {"name": "MTUCI V2 LMS API", "version": "1.0.0", "status": "running"}


@app.get("/health")
def health():
    return {"status": "ok"}
