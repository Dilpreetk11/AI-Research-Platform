from langchain_community.chat_models import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.core.config import settings
from app.services.rag_service import rag_service
import logging

logger = logging.getLogger(__name__)

class OllamaService:
    def __init__(self):
        self.llm = ChatOllama(
            model=settings.OLLAMA_MODEL,
            base_url=settings.OLLAMA_BASE_URL,
            temperature=0.7
        )
        self.output_parser = StrOutputParser()

    async def generate_response_stream(self, question: str, use_rag: bool = True):
        context = ""
        user_id = 0 # Placeholder if we need to track user in service, but passed in context usually
        
        if use_rag:
            docs = rag_service.query(question)
            context = "\n\n".join([doc.page_content for doc in docs])
            logger.info(f"Retrieved {len(docs)} documents for context")

        prompt_template = """
        Answer the question based only on the following context:

        {context}

        Question: {question}
        """ if context else "Question: {question}"

        prompt = ChatPromptTemplate.from_template(prompt_template)
        chain = prompt | self.llm | self.output_parser

        input_data = {"context": context, "question": question} if context else {"question": question}
        
        # Stream the response
        async for chunk in chain.astream(input_data):
            yield chunk

ollama_service = OllamaService()
