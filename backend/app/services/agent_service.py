from typing import List, Dict, Any
from app.services.ollama_service import ollama_service
from app.services.rag_service import rag_service
from app.services.analysis_service import analysis_service
import logging

logger = logging.getLogger(__name__)

class AgentService:
    def __init__(self):
        pass

    async def run_research_task(self, query: str, file_path: str = None) -> Dict[str, Any]:
        """
        Orchestrates a research task:
        1. Planner: Deconstructs the query.
        2. Researcher: Retrieves information (RAG).
        3. Analyst: Analyze data (if file provided).
        4. Reporter: Synthesizes answer.
        """
        logger.info(f"Starting research task for: {query}")
        
        # Step 1: Planning
        plan = await self._plan_task(query)
        logger.info(f"Plan: {plan}")

        # Step 2: Research (RAG)
        context = []
        rag_docs = rag_service.query(query, k=5)
        for doc in rag_docs:
            context.append(doc.page_content)
        
        # Step 3: Analysis (if needed)
        analysis_result = {}
        if file_path:
            analysis_result = analysis_service.analyze_file(file_path)

        # Step 4: Reporting
        final_report = await self._generate_report(query, context, analysis_result)
        
        return {
            "plan": plan,
            "research_context": len(context),
            "analysis_performed": bool(analysis_result),
            "report": final_report
        }

    async def _plan_task(self, query: str) -> str:
        prompt = f"Create a step-by-step research plan for the following query. Keep it concise.\nQuery: {query}"
        # We can reuse ollama service directly if we expose a generic method, 
        # but for now we'll assume generate_response handles simple prompts too.
        # Ideally, we should add a raw generation method to OllamaService.
        # For this implementation, we'll just use the chat endpoint logic wrapper.
        return ollama_service.generate_response(prompt, use_rag=False)

    async def _generate_report(self, query: str, context: List[str], analysis: Dict[str, Any]) -> str:
        context_str = "\n\n".join(context)
        analysis_str = str(analysis) if analysis else "No data analysis provided."
        
        prompt = f"""
        You are a Research Agent. Synthesize a comprehensive answer based on the following:

        Query: {query}

        Research Context:
        {context_str}

        Data Analysis:
        {analysis_str}

        Provide a structured report with headers.
        """
        return ollama_service.generate_response(prompt, use_rag=False)

agent_service = AgentService()
