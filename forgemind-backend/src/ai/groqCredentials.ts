/** Compatibility only. Existing credentials retain precedence; nothing is copied or logged. */
export function groqCredentialSource(env: NodeJS.ProcessEnv = process.env): 'GROQ_API_KEY' | 'FORGEMIND_GROQ_UPDATED_API_KEY' | null {
  if (env.GROQ_API_KEY?.trim()) return 'GROQ_API_KEY';
  if (env.FORGEMIND_GROQ_UPDATED_API_KEY?.trim()) return 'FORGEMIND_GROQ_UPDATED_API_KEY';
  return null;
}

export function groqApiKey(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const source = groqCredentialSource(env);
  return source ? env[source] : undefined;
}

/** Historical project vision evidence, not a claim of current account entitlement. */
export function groqVisionCompatibility(model: string): 'documented' | 'unsupported' | 'unverified' {
  if (model === 'qwen/qwen3.8-27b') return 'documented';
  if (model.startsWith('openai/gpt-oss-')) return 'unsupported';
  return 'unverified';
}
