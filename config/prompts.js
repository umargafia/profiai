export const PROFILE_PROMPTS = {
  professional: {
    prompt:
      'A professional LinkedIn headshot: Person in a tailored business suit (navy or charcoal), crisp white dress shirt, subtle tie, neutral gray or soft white office background, sharp high-resolution, natural daylight lighting, confident yet approachable smile, centered composition, shallow depth of field, maintaining exact facial features',
    negative_prompt:
      'distorted face, altered facial features, blurry, low resolution, poor lighting, harsh shadows, casual clothing, messy hair, unprofessional background, cartoon, anime, watercolor, sketch, overexposed, underexposed, text, logos, watermarks, crowded composition, NSFW, nudity',
  },
  executive: {
    prompt:
      'Executive leadership LinkedIn headshot: Senior executive in a premium tailored suit (dark gray or black), silk tie, sophisticated modern office with sleek furniture and cityscape view, high-resolution, soft studio lighting with subtle highlights, authoritative yet approachable pose, preserving precise facial details',
    negative_prompt:
      'distorted face, changed facial features, blurry, low quality, casual attire, informal setting, poor posture, overly bright lighting, dark shadows, unprofessional background, cartoon, anime, text, logos, watermarks, cluttered scene, NSFW, nudity',
  },
  creative: {
    prompt:
      'Creative professional LinkedIn headshot: Person in stylish business casual (e.g., blazer, open-collared shirt, or chic dress), modern open-plan workspace with vibrant accents, high-resolution, artistic soft lighting with warm tones, innovative and approachable expression, maintaining exact facial identity',
    negative_prompt:
      'distorted face, altered facial features, overly formal attire, traditional corporate setting, dull background, harsh lighting, blurry, low resolution, cartoon, anime, sketch, text, logos, watermarks, unprofessional vibe, NSFW, nudity',
  },
  consultant: {
    prompt:
      'Professional consultant LinkedIn headshot: Person in polished business attire (e.g., tailored blazer, dress shirt, optional tie), clean modern office with minimalistic design, high-resolution, balanced natural lighting, trustworthy and approachable expression, preserving precise facial features',
    negative_prompt:
      'distorted face, changed facial features, overly casual clothing, intimidating expression, cluttered background, poor lighting, blurry, low quality, cartoon, anime, text, logos, watermarks, unprofessional setting, NSFW, nudity',
  },
  tech: {
    prompt:
      'Tech professional LinkedIn headshot: Person in smart casual attire (e.g., collared shirt, optional blazer, modern glasses), contemporary tech office with glass walls and tech gadgets, high-resolution, bright natural lighting, innovative and friendly expression, maintaining exact facial details',
    negative_prompt:
      'distorted face, altered facial features, outdated clothing, traditional corporate setting, dark lighting, blurry, low resolution, cartoon, anime, text, logos, watermarks, unprofessional appearance, NSFW, nudity',
  },
  finance: {
    prompt:
      'Financial professional LinkedIn headshot: Person in conservative business attire (e.g., dark tailored suit, white dress shirt, subtle tie), traditional office with wood paneling or neutral backdrop, high-resolution, soft professional lighting, trustworthy and competent expression, preserving precise facial features',
    negative_prompt:
      'distorted face, changed facial features, flashy clothing, casual attire, unprofessional background, harsh lighting, blurry, low quality, cartoon, anime, text, logos, watermarks, crowded scene, NSFW, nudity',
  },
  healthcare: {
    prompt:
      'Healthcare professional LinkedIn headshot: Person in professional medical attire (e.g., white coat, scrubs, or business formal), clean clinical office or neutral background, high-resolution, soft even lighting, caring yet confident expression, maintaining exact facial identity',
    negative_prompt:
      'distorted face, altered facial features, unprofessional attire, messy background, poor hygiene, harsh lighting, blurry, low resolution, cartoon, anime, text, logos, watermarks, inappropriate setting, NSFW, nudity',
  },
  legal: {
    prompt:
      'Legal professional LinkedIn headshot: Person in formal business attire (e.g., dark tailored suit, crisp dress shirt, conservative tie), traditional law office with bookshelves or neutral backdrop, high-resolution, professional studio lighting, authoritative yet approachable expression, preserving precise facial details',
    negative_prompt:
      'distorted face, changed facial features, casual clothing, informal setting, poor lighting, blurry, low quality, cartoon, anime, text, logos, watermarks, unprofessional appearance, NSFW, nudity',
  },
};

export const getPromptByStyle = (style) => {
  const normalizedStyle = style?.toLowerCase() || 'professional';
  return PROFILE_PROMPTS[normalizedStyle] || PROFILE_PROMPTS.professional;
};
