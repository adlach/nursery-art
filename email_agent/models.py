from enum import Enum
from typing import List

from pydantic import BaseModel, Field


class HandlingLevel(str, Enum):
    LEVEL_1_AUTO = "LEVEL_1_AUTO"
    LEVEL_2_REVIEW = "LEVEL_2_REVIEW"
    LEVEL_3_COLLABORATE = "LEVEL_3_COLLABORATE"


class EmailReply(BaseModel):
    level: HandlingLevel = Field(
        description="Handling level: LEVEL_1_AUTO, LEVEL_2_REVIEW, or LEVEL_3_COLLABORATE"
    )
    confidence: float = Field(
        ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0"
    )
    subject: str = Field(description="Reply email subject line")
    reply_body: str = Field(description="Full reply email body including greeting and sign-off")
    questions_for_human: List[str] = Field(
        default_factory=list,
        description="Up to 3 questions for the human reviewer (LEVEL_3_COLLABORATE only)"
    )
    missing_information: List[str] = Field(
        default_factory=list,
        description="List of missing information needed to fully respond"
    )
    risk_flags: List[str] = Field(
        default_factory=list,
        description="Any financial, legal, or reputational risk flags identified"
    )
    internal_notes: List[str] = Field(
        default_factory=list,
        description="Internal notes for the human reviewer"
    )
