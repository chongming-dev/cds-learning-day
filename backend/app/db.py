from sqlmodel import SQLModel, Session, create_engine
import app.models  # noqa: F401  ensure tables register

_engine = None


def get_engine(url: str = "sqlite:///cve.db"):
    global _engine
    if _engine is None:
        _engine = create_engine(url, connect_args={"check_same_thread": False})
    return _engine


def init_db(engine):
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(get_engine()) as session:
        yield session
