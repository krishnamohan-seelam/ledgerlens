from datetime import date
from typing import Generic, Literal, TypeVar, Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints
from pydantic.alias_generators import to_camel

T = TypeVar("T")

Currency = Literal["INR", "USD", "EUR"]
Status = Literal["pending", "reconciled", "void"]


class CamelModel(BaseModel):
    # Python fields are snake_case, but the JSON uses camelCase like the Zod schemas.
    model_config = ConfigDict(alias_generator=to_camel, 
                              populate_by_name=True,
                              json_schema_serialization_defaults_required=True,
                              )


class Transaction(CamelModel):
    id: str
    amount_minor: int
    currency: Currency
    status: Status
    booked_at: str
    counterparty: str | None = None
    note: str | None = None
    version: int = 1 

class TransactionIn(CamelModel):
    # Same rule as the form: 2+ characters after trimming. FastAPI answers 422 when it fails.
    counterparty: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2)]
    amount_minor: int
    currency: Currency
    booked_at: date


class Account(CamelModel):
    id: int
    name: str
    currency: Currency
    balance_minor: int


class Page(CamelModel, Generic[T]):
    items: list[T]
    next_cursor: str | None = None

class NoteIn(CamelModel):
    note:str