import os
import shutil
from typing import List, Optional
from langchain_community.document_loaders import PyPDFLoader, TextLoader, CSVLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import OllamaEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)
file_handler = logging.FileHandler('rag_service.log')
file_handler.setLevel(logging.INFO)
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
file_handler.setFormatter(formatter)
logger.addHandler(file_handler)

class RAGService:
    def __init__(self):
        self.embeddings = OllamaEmbeddings(
            model=settings.OLLAMA_EMBEDDING_MODEL,
            base_url=settings.OLLAMA_BASE_URL
        )
        self.vector_store = Chroma(
            persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
            embedding_function=self.embeddings
        )
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )

    async def save_file(self, file, filename: str) -> str:
        # Use absolute path to ensure consistency with delete_document
        file_path = os.path.abspath(os.path.join(settings.UPLOAD_DIRECTORY, filename))
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return file_path

    def ingest_document(self, file_path: str):
        try:
            logger.info(f"Starting ingestion process for: {file_path}")
            ext = os.path.splitext(file_path)[1].lower()
            if ext == ".pdf":
                loader = PyPDFLoader(file_path)
            elif ext == ".csv":
                loader = CSVLoader(file_path)
            else:
                loader = TextLoader(file_path)
            
            logger.info("Loading document content...")
            docs = loader.load()
            logger.info(f"Loaded {len(docs)} documents/pages.")
            
            logger.info("Splitting documents into chunks...")
            chunks = self.text_splitter.split_documents(docs)
            logger.info(f"Created {len(chunks)} chunks. Starting vector store addition...")
            
            # Add to vector store
            import time
            start_time = time.time()
            self.vector_store.add_documents(documents=chunks)
            end_time = time.time()
            logger.info(f"Successfully added chunks to ChromaDB in {end_time - start_time:.2f} seconds.")
            
            return {"status": "success", "chunks": len(chunks)}
        except Exception as e:
            logger.error(f"Error ingesting document: {str(e)}")
            raise e

    def query(self, query: str, k: int = 4) -> List[Document]:
        return self.vector_store.similarity_search(query, k=k)

    def delete_document(self, filename: str):
        try:
            # Construct the absolute path derived from UPLOAD_DIRECTORY
            # This must match what is stored in metadata['source']
            abs_path = os.path.abspath(os.path.join(settings.UPLOAD_DIRECTORY, filename))
            rel_path = os.path.join(settings.UPLOAD_DIRECTORY, filename)
            
            logger.info(f"Attempting to delete document. Abs: {abs_path}, Rel: {rel_path}")
            
            # ChromaDB deletion by metadata - try both distinct paths to be safe
            self.vector_store.delete(where={"source": abs_path})
            self.vector_store.delete(where={"source": rel_path})
            
            # Delete file from disk
            if os.path.exists(abs_path):
                os.remove(abs_path)
                logger.info(f"Deleted file from disk: {abs_path}")
                return True
            elif os.path.exists(rel_path): # Fallback
                os.remove(rel_path)
                logger.info(f"Deleted file from disk: {rel_path}")
                return True
            else:
                logger.warning(f"File not found on disk: {abs_path}")
                # Even if file not on disk, we consider it 'deleted' from system if we cleaned DB
                return True
            
        except Exception as e:
            logger.error(f"Error deleting document: {str(e)}")
            return False

rag_service = RAGService()
