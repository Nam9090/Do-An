from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "SmartLand AI"
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/smartland_db"
    SECRET_KEY: str = "change-this-secret-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    class Config:
        env_file = ".env"


settings = Settings()
