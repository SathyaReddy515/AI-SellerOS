from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class SourceCitationSchema(BaseModel):
    document_id: str = Field(description="Unique document ID")
    document_name: str = Field(description="Document file name")
    page: Optional[int] = Field(default=None, description="Page number in source doc")
    extracted_snippet: str = Field(description="Grounded source passage")
    relevance_score: float = Field(description="Semantic match score between 0 and 1")

class AIExtractedFieldSchema(BaseModel):
    field_key: str
    field_name: str
    original_value: Optional[str] = None
    ai_value: str
    confidence: float = Field(description="Confidence percentage 0-100")
    confidence_level: str = Field(description="'high' | 'medium' | 'low'")
    source: Optional[SourceCitationSchema] = None
    reasoning: Optional[str] = None

class ProductExtractionRequest(BaseModel):
    catalog_id: str
    raw_text: Optional[str] = ""
    source_filename: str

class ProductExtractionResponse(BaseModel):
    product_id: str
    title: AIExtractedFieldSchema
    category: AIExtractedFieldSchema
    brand: AIExtractedFieldSchema
    price: float
    description: str
    bullet_points: List[str] = Field(default_factory=list)
    attributes: Dict[str, AIExtractedFieldSchema] = Field(default_factory=dict)
    overall_confidence: float
    grounded_citations: List[SourceCitationSchema] = Field(default_factory=list)

class RAGQueryRequest(BaseModel):
    query: str
    collection_name: str = Field(default="seller_knowledge", description="seller_knowledge or marketplace_rules")
    top_k: int = Field(default=3, description="Number of context chunks to retrieve")

class RAGQueryResponse(BaseModel):
    answer: str
    confidence: float
    citations: List[SourceCitationSchema] = Field(default_factory=list)

class ClassifyRequest(BaseModel):
    title: str
    description: Optional[str] = ""

class ClassifyResponse(BaseModel):
    primary_category: str
    sub_category: str
    confidence: float
    marketplace_taxonomy_node: str

class ValidateRequest(BaseModel):
    target_marketplace: str
    canonical_product: Dict[str, Any] = Field(default_factory=dict)

class ValidateResponse(BaseModel):
    is_valid: bool
    validation_status: str
    issues_count: int
    validation_errors: List[str] = Field(default_factory=list)
