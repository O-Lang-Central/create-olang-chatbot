workflow rag_chatbot_ingest_v1 {
  allow: [
    @o-lang/memory-sqlite
  ]
  
  // Ingest documents from ./docs into vector store
  step 1: Action memory-sqlite "ingest documents from: {doc_root}" saveAs result
  
  return result
}