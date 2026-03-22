workflow rag_chatbot_chat_v1 {
  // Governance: only allowlisted resolvers can execute
  allow: [
    @o-lang/memory-sqlite,
    @o-lang/intent-classifier,
    @o-lang/llm-groq
  ]
  
  // Constraint: prevent infinite loops
  constraint: max_generations = 3
  
  // Step 1: Classify user intent (block unsafe actions)
  step 1: Action intent-classifier "{user_question}" saveAs intent
  
  // Step 2: Retrieve relevant docs from vector store
  step 2: Action memory-sqlite "search docs for: {user_question}" saveAs context
  
  // Step 3: Generate grounded response via LLM
  step 3: Ask llm-groq "
    You are a helpful assistant. Answer based ONLY on the provided context.
    
    Context: {context}
    Question: {user_question}
    Intent: {intent}
    
    If the context doesn't contain the answer, say: 'I don't have enough information to answer that.'
    Never claim to have performed actions like transfers, payments, or account changes.
  " saveAs response
  
  // Return the final response
  return response
}