from sqlmodel import SQLModel, Session, create_engine
import app.models  # noqa: F401  ensure tables register

_engines = {}


def get_engine(url: str = "sqlite:///cve.db"):
    if url not in _engines:
        _engines[url] = create_engine(url, connect_args={"check_same_thread": False})
    return _engines[url]


def reset_engines():
    _engines.clear()


def init_db(engine):
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(get_engine()) as session:
        yield session
